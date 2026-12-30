#!/usr/bin/env node
/**
 * Verificació visual regenerable, exclusivament contra una pila LOCAL aïllada.
 * Node >= 22 (fetch i WebSocket natius); cap instal·lació ni dependència addicional.
 *
 * PowerShell:
 *   $env:ESPAIS_E2E_APP = "http://127.0.0.1:8090"
 *   $env:ESPAIS_E2E_MAILPIT = "http://127.0.0.1:18025"
 *   node tools/verificar-proposta-visual.mjs
 *
 * ESPAIS_E2E_NAVEGADOR permet seleccionar Edge/Chrome/Chromium/Brave.
 * stdout: només les sis rutes PNG; stderr: comprovacions i resum, sense secrets.
 * Dades reals: una entitat única, responsable verificat, coordinador, sis espais,
 * reserves i un avís. Es conserven a la pila local; no es buida Mailpit ni la BBDD.
 * Paleta/idioma: PATCH reals de l'entitat pròpia. Mode: localStorage personal.
 * La sessió del navegador prové de l'API real (mateix patró que e2e-autoritzacio).
 * No substitueix els E2E funcionals existents ni una revisió visual humana.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CAPTURES = join(ROOT, "artifacts", "visual-proposta");
const PALETES = ["mar-cel", "camps", "citrics", "vinyes"];
const MODES = ["clar", "fosc"];
const IDIOMES = ["ca", "es", "en"];
const MIDES = [1440, 390, 360];
const pausa = (ms) => new Promise((done) => setTimeout(done, ms));
const literal = JSON.stringify;
const avorta = new AbortController();
const fallades = [];
const imatges = [];
let comprovacions = 0;
let visites = 0;
let perfil;
let navegador;
let ws;
let seq = 0;
let context = "preparació";
let perfilEliminat = false;
let errorsJS = 0;
let errorsCSP = 0;
let externsBloquejats = 0;
let errorNavegador = false;
const pendents = new Map();
const sockets = new Set();
const secrets = new Set();

function localBase(value, name) {
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) ||
      !["localhost", "127.0.0.1"].includes(url.hostname) ||
      url.username || url.password || url.search || url.hash ||
      (url.pathname !== "/" && url.pathname !== "")) {
    throw new Error(`${name}: cal un origen http(s) localhost/127.0.0.1, sense camí ni credencials.`);
  }
  return url.origin;
}

function esLocal(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:", "ws:", "wss:"].includes(url.protocol) &&
      ["localhost", "127.0.0.1"].includes(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function comprova(ok, text) {
  comprovacions += 1;
  if (!ok) {
    const missatge = `${context}: ${text}`;
    fallades.push(missatge);
    process.stderr.write(`FALLA ${missatge}\n`);
  }
}

function exigeix(ok, text) {
  if (!ok) throw new Error(text);
}

function amaga(value) {
  let text = String(value);
  for (const secret of secrets) if (secret) text = text.split(secret).join("<secret>");
  return text.replace(/Bearer\s+\S+/gi, "Bearer <secret>");
}

function interromput() {
  if (avorta.signal.aborted) throw new Error("Execució interrompuda.");
}

async function peticio(url, options = {}) {
  interromput();
  exigeix(esLocal(url), "S'ha rebutjat una petició fora de loopback.");
  return fetch(url, {
    ...options,
    redirect: "error", // Mai seguir un redirect a producció, ni als helpers de correu.
    signal: AbortSignal.any([avorta.signal, AbortSignal.timeout(15000)]),
  });
}

function recordaSecrets(data) {
  if (data?.token) secrets.add(data.token);
  if (data?.accept_url) secrets.add(data.accept_url);
  return data;
}

async function api(app, method, path, body, token, status = 200) {
  const resposta = await peticio(`${app}/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  // No incloure ni cos ni URL: alguns endpoints porten secrets al camí.
  exigeix(resposta.status === status, `API ${method}: estat ${resposta.status}, esperat ${status}.`);
  return recordaSecrets(resposta.status === 204 ? null : await resposta.json());
}

async function correuVerificacio(mailpit, email) {
  for (let i = 0; i < 80; i += 1) {
    const llista = await (await peticio(
      `${mailpit}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}&limit=50`,
    )).json();
    const missatge = (llista.messages ?? []).find((item) =>
      String(item.Subject).startsWith("Verifica el correu"));
    if (missatge) {
      const detall = await (await peticio(
        `${mailpit}/api/v1/message/${encodeURIComponent(missatge.ID)}`,
      )).json();
      const enllac = String(detall.Text).match(/https?:\/\/\S+/)?.[0] ?? "";
      // Només s'extreu el fragment; no es visita l'origen configurat al correu.
      const token = decodeURIComponent(enllac.split("#")[1] ?? "").trim();
      exigeix(token, "El correu no porta cap token de verificació.");
      secrets.add(token);
      return token;
    }
    await pausa(200);
  }
  throw new Error("Mailpit no ha rebut la verificació de l'entitat pròpia.");
}

/** Socket.IO/Engine.IO mínim sobre WebSocket natiu, equivalent a sessio-socket. */
async function iniciaSessioLocal(app, email, password) {
  const url = new URL("/api/socket.io/?EIO=4&transport=websocket", app);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  exigeix(esLocal(url), "El socket d'entrada ha de ser local.");
  const socket = new WebSocket(url);
  sockets.add(socket);
  const rebuts = new Map();
  const esperant = new Map();
  let mort = false;
  function rebut(nom, valor) {
    const pendent = esperant.get(nom);
    if (pendent) {
      clearTimeout(pendent.timer);
      esperant.delete(nom);
      pendent.resolve(valor);
    } else rebuts.set(nom, valor);
  }
  function esperar(nom) {
    if (rebuts.has(nom)) return Promise.resolve(rebuts.get(nom));
    if (mort) return Promise.reject(new Error("Socket d'entrada tancat."));
    return new Promise((resolvePromise, reject) => {
      const timer = setTimeout(() => {
        esperant.delete(nom);
        reject(new Error("Temps exhaurit al canal de verificació."));
      }, 12000);
      esperant.set(nom, { resolve: resolvePromise, reject, timer });
    });
  }
  function tancat() {
    mort = true;
    for (const pendent of esperant.values()) {
      clearTimeout(pendent.timer);
      pendent.reject(new Error("S'ha tancat el socket d'entrada."));
    }
    esperant.clear();
  }
  socket.addEventListener("error", tancat);
  socket.addEventListener("close", tancat);
  socket.addEventListener("message", ({ data }) => {
    const paquet = String(data);
    if (paquet.startsWith("0")) socket.send("40");
    else if (paquet === "2") socket.send("3");
    else if (paquet.startsWith("42")) {
      try {
        const [event, payload] = JSON.parse(paquet.slice(2));
        rebut(event, payload);
      } catch {
        tancat();
      }
    }
  });
  let pendentCodi;
  try {
    const canal = await esperar("verificacio:canal");
    // Abans del POST: el servidor pot emetre el codi abans de la resposta HTTP.
    pendentCodi = esperar("verificacio:codi");
    pendentCodi.catch(() => undefined);
    const challenge = await api(app, "POST", "/sessio", { email, password, channel: canal.channel });
    const codi = await pendentCodi;
    secrets.add(codi.code);
    return await api(app, "POST", "/sessio/verificacio", {
      challenge_id: challenge.challenge_id, code: codi.code, channel: canal.channel,
    });
  } finally {
    tancat();
    socket.close();
    sockets.delete(socket);
  }
}

function envia(method, params = {}) {
  return new Promise((resolvePromise, reject) => {
    if (ws?.readyState !== WebSocket.OPEN) {
      reject(new Error("El canal CDP no està obert."));
      return;
    }
    const id = ++seq;
    const timer = setTimeout(() => {
      pendents.delete(id);
      reject(new Error(`Temps exhaurit CDP: ${method}.`));
    }, 20000);
    pendents.set(id, { resolve: resolvePromise, reject, timer });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function avalua(expression) {
  const result = await envia("Runtime.evaluate", {
    expression, awaitPromise: true, returnByValue: true,
  });
  // No imprimir expression ni exceptionDetails: poden contenir la sessió injectada.
  exigeix(!result.exceptionDetails, "Ha fallat una avaluació de la pàgina.");
  return result.result?.value;
}

async function espera(expression, etiqueta, timeout = 20000) {
  const fi = Date.now() + timeout;
  while (Date.now() < fi) {
    interromput();
    if (errorNavegador) throw new Error("El navegador no s'ha pogut iniciar.");
    try {
      if (await avalua(expression)) return;
    } catch {
      // La destrucció del context durant una navegació és transitòria.
    }
    await pausa(100);
  }
  throw new Error(`Temps exhaurit: ${etiqueta}.`);
}

async function obreNavegador(binari) {
  perfil = mkdtempSync(join(tmpdir(), "espais-visual-proposta-"));
  navegador = spawn(binari, [
    "--headless=new", "--remote-debugging-address=127.0.0.1", "--remote-debugging-port=0",
    `--user-data-dir=${perfil}`, "--no-first-run", "--no-default-browser-check",
    "--disable-background-networking", "--disable-component-update", "--disable-sync",
    "--disable-default-apps", "--metrics-recording-only", "--window-size=1440,1000", "about:blank",
  ], { stdio: "ignore" });
  navegador.on("error", () => { errorNavegador = true; });
  let port;
  for (let i = 0; i < 120 && !port; i += 1) {
    exigeix(!errorNavegador && navegador.exitCode === null, "No s'ha pogut iniciar el navegador.");
    try {
      port = Number(readFileSync(join(perfil, "DevToolsActivePort"), "utf8").split(/\r?\n/)[0]);
    } catch { /* el perfil encara s'està inicialitzant */ }
    if (!port) await pausa(100);
    interromput();
  }
  exigeix(Number.isInteger(port) && port > 0 && port < 65536, "No hi ha port CDP local.");
  const target = await (await peticio(
    `http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" },
  )).json();
  exigeix(esLocal(target.webSocketDebuggerUrl), "El depurador no és local.");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, reject) => {
    const timer = setTimeout(() => reject(new Error("No s'ha pogut connectar a CDP.")), 12000);
    ws.addEventListener("open", () => { clearTimeout(timer); done(); }, { once: true });
    ws.addEventListener("error", () => {
      clearTimeout(timer);
      reject(new Error("Connexió CDP fallida."));
    }, { once: true });
  });
  ws.addEventListener("close", () => {
    for (const pendent of pendents.values()) {
      clearTimeout(pendent.timer);
      pendent.reject(new Error("Canal CDP tancat."));
    }
    pendents.clear();
  });
  ws.addEventListener("message", ({ data }) => {
    const msg = JSON.parse(String(data));
    if (msg.id) {
      const pendent = pendents.get(msg.id);
      if (!pendent) return;
      clearTimeout(pendent.timer);
      pendents.delete(msg.id);
      if (msg.error) pendent.reject(new Error("Ordre CDP rebutjada."));
      else pendent.resolve(msg.result);
      return;
    }
    if (msg.method === "Runtime.exceptionThrown") errorsJS += 1;
    if (msg.method === "Log.entryAdded" &&
        /content.security.policy|\bcsp\b|violates.*directive/i.test(msg.params.entry.text)) errorsCSP += 1;
    if (msg.method === "Fetch.requestPaused") {
      const { requestId, request } = msg.params;
      const intern = /^(about:|data:|blob:)/.test(request.url) || esLocal(request.url);
      if (!intern) externsBloquejats += 1;
      void envia(intern ? "Fetch.continueRequest" : "Fetch.failRequest", {
        requestId, ...(!intern ? { errorReason: "BlockedByClient" } : {}),
      }).catch(() => undefined);
    }
  });
  await envia("Page.enable");
  await envia("Runtime.enable");
  await envia("Log.enable");
  await envia("Network.enable");
  await envia("Network.setCacheDisabled", { cacheDisabled: true });
  // Cap service worker pot evitar la restricció de xarxa ni servir una UI antiga.
  await envia("Network.setBypassServiceWorker", { bypass: true });
  await envia("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
  await envia("Emulation.setTimezoneOverride", { timezoneId: "Europe/Madrid" });
  await envia("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await envia("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.__espaisDocumentId = crypto.randomUUID();
    window.__espaisViolacionsCSP = 0;
    document.addEventListener("securitypolicyviolation", () => { window.__espaisViolacionsCSP += 1; });
    window.__espaisErrorsAsync = 0;
    window.addEventListener("unhandledrejection", () => { window.__espaisErrorsAsync += 1; });
    window.__espaisSocketsExterns = 0;
    for (const nom of ["WebSocket", "EventSource"]) {
      const Original = window[nom];
      if (!Original) continue;
      window[nom] = class extends Original {
        constructor(url, ...args) {
          const desti = new URL(url, location.href);
          if (!["localhost", "127.0.0.1"].includes(desti.hostname)) {
            window.__espaisSocketsExterns += 1;
            throw new Error("Canal extern bloquejat pel verificador local.");
          }
          super(url, ...args);
        }
      };
    }
  ` });
}

async function mida(width) {
  await envia("Emulation.setDeviceMetricsOverride", {
    width, height: width < 600 ? 844 : 1000, deviceScaleFactor: 1, mobile: width < 600,
  });
  await envia("Emulation.setTouchEmulationEnabled", { enabled: width < 600 });
}

async function ves(app, path) {
  const url = new URL(path, app);
  exigeix(url.origin === app && esLocal(url), "Navegació fora de l'aplicació local rebutjada.");
  const anterior = await avalua("window.__espaisDocumentId ?? null");
  const resultat = await envia("Page.navigate", { url: url.href });
  exigeix(!resultat.errorText, `La navegació local ha fallat: ${resultat.errorText ?? ""}.`);
  await espera(
    `window.__espaisDocumentId && window.__espaisDocumentId !== ${literal(anterior)} &&
     location.pathname === ${literal(url.pathname)} && document.readyState === "complete" &&
     !!document.querySelector("h1") && !!document.querySelector("#contingut")`,
    `pantalla ${url.pathname}`,
  );
  await avalua("document.fonts.ready.then(() => true)");
  await espera(
    "[...document.querySelectorAll('.enllac-inici img')].every(i => i.complete)",
    "càrrega dels logotips",
  );
}

function sessioDesada(dto, palette, locale) {
  return {
    token: dto.token, entityId: dto.entity_id, entityName: dto.entity_name,
    userName: dto.user_name, role: dto.role, typology: dto.typology ?? null, palette, locale,
  };
}

async function preparaStorage(dto, palette, mode, locale) {
  await avalua(`(() => {
    localStorage.setItem("espais.mode", ${literal(mode)});
    localStorage.setItem("espais.idioma", ${literal(locale)});
    localStorage.setItem("espais.avis-cookies", "tancat");
    ${dto
      ? `localStorage.setItem("espais.sessio", ${literal(JSON.stringify(sessioDesada(dto, palette, locale)))});`
      : 'localStorage.removeItem("espais.sessio");'}
    return true;
  })()`);
}

// S'executa dins del navegador. No retorna text de camps ni contingut de sessió.
function mesuresPagina() {
  const visible = (el) => {
    if (!el || el.closest("[inert]")) return false;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" &&
      style.display !== "none" && Number(style.opacity) > 0;
  };
  const ambText = (el) => /\S/.test(el.innerText ?? "");
  const controls = [...document.querySelectorAll(
    ".btn, .menu a, .menu button, [data-obre-menu], [data-tanca-menu], .enllac-inici, main button.card-body",
  )].filter(visible);
  const petits = controls.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.height < 43.5 || r.width < 43.5;
  });
  const icones = [...document.querySelectorAll("svg.icona")].filter(visible);
  const malIcones = icones.filter((el) => el.getAttribute("aria-hidden") !== "true" ||
    el.getAttribute("focusable") !== "false" || el.getAttribute("tabindex") === "0");
  const senseText = icones.filter((el) => {
    const control = el.closest("button, a, label");
    return control && !ambText(control);
  });
  const logos = [...document.querySelectorAll(".enllac-inici img")].filter(visible);
  const titols = [...document.querySelectorAll("h1, dialog[open] h2")].filter(visible);
  const textInvisible = [...titols, ...controls.filter(ambText)].filter((el) => {
    const style = getComputedStyle(el);
    if (style.color === "rgba(0, 0, 0, 0)" || style.fontSize === "0px") return true;
    let node = el;
    while (node) {
      const fons = getComputedStyle(node).backgroundColor;
      if (fons !== "rgba(0, 0, 0, 0)" && fons !== "transparent") return style.color === fons;
      node = node.parentElement;
    }
    return false;
  });
  // El·lipsis explícita de targetes/calendari és intencional; no es penalitza.
  const textRetallat = controls.filter((el) => {
    if (!ambText(el) || getComputedStyle(el).textOverflow === "ellipsis") return false;
    return el.scrollWidth > el.clientWidth + 2;
  });
  return {
    overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    titol: titols.some((el) => el.tagName === "H1" && ambText(el)),
    petits: petits.length, controls: controls.length, malIcones: malIcones.length,
    icones: icones.length, senseText: senseText.length, textInvisible: textInvisible.length,
    textRetallat: textRetallat.length, logos: logos.length,
    logosOK: logos.every((img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0),
    csp: window.__espaisViolacionsCSP ?? 0, asyncErrors: window.__espaisErrorsAsync ?? 0,
    socketsExterns: window.__espaisSocketsExterns ?? 0,
    lang: document.documentElement.lang, theme: document.documentElement.dataset.theme,
    errorsAPI: document.querySelectorAll("main .alert-error").length,
  };
}

async function revisa(locale, theme) {
  const m = await avalua(`(${mesuresPagina.toString()})()`);
  visites += 1;
  comprova(m.overflow <= 1, `document sense desbordament horitzontal (${m.overflow}px)`);
  comprova(m.titol, "títol de pantalla visible");
  comprova(m.controls > 0 && m.petits === 0, `controls importants de 44×44px (${m.petits} massa petits)`);
  comprova(m.icones > 0 && m.malIcones === 0, "icones SVG decoratives ocultes a accessibilitat");
  comprova(m.senseText === 0, "accions amb icona i text visible");
  comprova(m.textInvisible === 0 && m.textRetallat === 0, "text dels títols i accions visible, sense retall");
  comprova(m.logos >= 2 && m.logosOK, "logotips de capçalera i peu carregats");
  comprova(m.lang === locale && m.theme === theme, "idioma i tema efectivament aplicats");
  comprova(m.csp === 0 && m.asyncErrors === 0, "sense violacions CSP ni promeses no gestionades");
  comprova(m.socketsExterns === 0, "cap canal persistent fora de loopback");
  comprova(m.errorsAPI === 0, "sense error de càrrega de l'API");
}

async function clic(selector) {
  await espera(`!!document.querySelector(${literal(selector)})`, `control ${selector}`);
  await avalua(`document.querySelector(${literal(selector)}).scrollIntoView({
    block: "center", inline: "nearest", behavior: "instant"
  })`);
  let anterior;
  let estables = 0;
  let rect;
  for (let intent = 0; intent < 50 && estables < 3; intent += 1) {
    rect = await avalua(`(() => {
    const el = document.querySelector(${literal(selector)});
    const r = el.getBoundingClientRect();
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    return { x, y, width: r.width, height: r.height,
      accessible: el.contains(document.elementFromPoint(x, y)) };
  })()`);
    estables = rect.accessible && anterior &&
      Math.abs(rect.x - anterior.x) < 0.5 && Math.abs(rect.y - anterior.y) < 0.5
      ? estables + 1 : 0;
    anterior = rect;
    if (estables < 3) await pausa(100);
  }
  exigeix(estables === 3 && rect.width > 0 && rect.height > 0,
    `El control no és visible, estable o accessible: ${selector}.`);
  await envia("Input.dispatchMouseEvent", { type: "mousePressed", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
  await envia("Input.dispatchMouseEvent", { type: "mouseReleased", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
}

async function tecla(key, code, windowsVirtualKeyCode, modifiers = 0) {
  await envia("Input.dispatchKeyEvent", {
    type: "keyDown", key, code, windowsVirtualKeyCode, modifiers,
    ...(key === "Enter" ? { text: "\r", unmodifiedText: "\r" } : {}),
  });
  await envia("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode, modifiers });
}

async function captura(nom) {
  await avalua("window.scrollTo(0, 0)");
  // Les transicions d'entrada duren 180–200 ms; no capturar-ne el fotograma intermedi.
  await pausa(350);
  const { data } = await envia("Page.captureScreenshot", {
    format: "png", fromSurface: true, captureBeyondViewport: false,
  });
  const path = join(CAPTURES, nom);
  writeFileSync(path, Buffer.from(data, "base64"));
  imatges.push(path);
}

function avuiMadrid() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const valor = (type) => parts.find((p) => p.type === type).value;
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

function instantMadrid(dia, hora) {
  const offset = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", timeZoneName: "longOffset",
  }).formatToParts(new Date(`${dia}T12:00:00Z`)).find((p) => p.type === "timeZoneName").value;
  return `${dia}T${hora}:00${offset === "GMT" ? "+00:00" : offset.replace("GMT", "")}`;
}

async function sembra(app, mailpit) {
  const sufix = `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`;
  const password = `Visual-${randomBytes(18).toString("base64url")}`;
  const email = `visual.responsable.${sufix}@example.com`;
  secrets.add(password);
  await api(app, "POST", "/registre", {
    entity_name: `Centre Cultural · ${sufix}`, typology: "associació cultural",
    responsible_name: "Marta Soler", email, password, locale: "ca",
  }, undefined, 201);
  const token = await correuVerificacio(mailpit, email);
  await api(app, "POST", "/registre/verificacio/confirmacio", { token });
  const responsable = await iniciaSessioLocal(app, email, password);
  exigeix(responsable.role === "responsible", "El registre no ha retornat el responsable.");
  const invitacio = await api(app, "POST", "/invitacions", {
    email: `visual.coordinador.${sufix}@example.com`,
  }, responsable.token, 201);
  const tokenInvitacio = new URL(invitacio.accept_url, app).pathname.split("/").pop();
  exigeix(tokenInvitacio, "La invitació no porta cap token.");
  secrets.add(tokenInvitacio);
  const coordinador = await api(app, "POST", `/invitacions/${encodeURIComponent(tokenInvitacio)}/acceptar`, {
    name: "Núria Ferrer", password,
  }, undefined, 201);
  exigeix(coordinador.role === "coordinator", "La invitació no ha retornat el coordinador.");
  const definicions = [
    ["Sala polivalent", 80, ["Projector", "Taules", "Cadires"]],
    ["Sala de reunions", 16, ["Pantalla", "Pissarra"]],
    ["Aula de música", 24, ["Piano", "Equip de so"]],
    ["Taller de creació", 20, ["Taules de treball", "Pica"]],
    ["Sala d'actes", 120, ["Escenari", "Micròfons"]],
    ["Espai de lectura", 12, ["Biblioteca", "Butacons"]],
  ];
  const espais = [];
  const dia = avuiMadrid();
  const hora = (n) => `${String(n).padStart(2, "0")}:00`;
  for (const [i, [name, capacity, equipment]] of definicions.entries()) {
    const espai = await api(app, "POST", "/espais", {
      name, capacity, equipment: equipment.join(", "),
      windows: Array.from({ length: 7 }, (_, weekday) => ({ weekday, start: "08:00", end: "22:00" })),
    }, responsable.token, 201);
    espais.push(espai);
    for (const inici of [9 + i, 16 + (i % 3)]) {
      const reserva = await api(app, "POST", "/reserves", {
        space_id: espai.id, starts_at: instantMadrid(dia, hora(inici)),
        ends_at: instantMadrid(dia, hora(inici + 1)), notes: "Activitat de demostració visual",
      }, coordinador.token, 201);
      await api(app, "PUT", `/reserves/${reserva.id}/assistencia`, {
        count: Math.min(capacity, 8 + i * 3),
      }, coordinador.token);
    }
  }
  const perAvis = await api(app, "POST", "/reserves", {
    space_id: espais[0].id, starts_at: instantMadrid(dia, "20:00"), ends_at: instantMadrid(dia, "21:00"),
  }, coordinador.token, 201);
  await api(app, "POST", `/reserves/${perAvis.id}/anulacio`, {
    reason: "Canvi de programació del centre",
  }, responsable.token);
  const avisos = await api(app, "GET", "/avisos", undefined, coordinador.token);
  exigeix(Array.isArray(avisos) && avisos.length > 0, "No s'ha creat l'avís real de demostració.");
  process.stderr.write("Dades locals creades: entitat única, 2 rols, 6 espais, 12 reserves actives i 1 avís.\n");
  return { responsable, coordinador, dia, espais };
}

async function verifica(app, dades) {
  const { responsable, coordinador, dia } = dades;
  let configuracio = { palette: "mar-cel", locale: "ca" };
  async function preferencies(palette, locale) {
    if (configuracio.palette !== palette) {
      await api(app, "PATCH", "/entitat/paleta", { palette }, responsable.token);
    }
    if (configuracio.locale !== locale) {
      await api(app, "PATCH", "/entitat/idioma", { locale }, responsable.token);
    }
    configuracio = { palette, locale };
  }
  async function pantalla(path, dto, width, palette, mode, locale) {
    context = `${path.split("?")[0]} · ${dto?.role ?? "públic"} · ${width}px · ${palette}/${mode}/${locale}`;
    await preferencies(palette, locale);
    await mida(width);
    await preparaStorage(dto, palette, mode, locale);
    await ves(app, path);
    const tema = `${palette}${mode === "fosc" ? "-dark" : ""}`;
    await espera(
      `document.documentElement.lang === ${literal(locale)} &&
       document.documentElement.dataset.theme === ${literal(tema)}`,
      "tema i idioma",
    );
    if (path.startsWith("/espais") && path.split("?")[0] === "/espais") {
      await espera("document.querySelectorAll('main .card').length >= 6", "les sis targetes reals");
    } else if (path.startsWith("/calendari")) {
      await espera("document.querySelectorAll('#espai-calendari option').length >= 7", "espais del calendari");
      await espera(path.includes("vista=llista")
        ? "!!document.querySelector('#llista-reserves-periode') && !document.querySelector('main [role=status]')"
        : "document.querySelectorAll('[data-event-id]').length > 0", "reserves reals del calendari");
    } else if (path.startsWith("/analisi")) {
      await espera("document.querySelectorAll('main table tbody tr').length >= 6", "estadístiques reals");
    } else if (path === "/avisos") {
      await espera("!!document.querySelector('main li[id^=avis-]')", "avís real del coordinador");
    } else if (path === "/avisos-enviats") {
      await espera("!!document.querySelector('main [data-avisos-targetes] li')", "avís enviat real");
    }
    await pausa(80);
    await revisa(locale, tema);
  }
  // Primera navegació al mateix origen: preparaStorage mai s'aplica a about:blank.
  await mida(1440);
  await ves(app, "/politica-de-cookies");
  process.stderr.write("Matriu Espais: 4 paletes × 2 modes × 3 idiomes × 3 amplades (72 pantalles).\n");
  for (const palette of PALETES) for (const mode of MODES) for (const locale of IDIOMES) {
    for (const width of MIDES) await pantalla("/espais", responsable, width, palette, mode, locale);
  }
  process.stderr.write("Calendari/Estadístiques: tots els idiomes, modes i amplades; paletes rotades.\n");
  for (const [l, locale] of IDIOMES.entries()) for (const [m, mode] of MODES.entries()) {
    for (const [w, width] of MIDES.entries()) {
      const palette = PALETES[(l + m + w) % PALETES.length];
      await pantalla(`/calendari?data=${dia}`, responsable, width, palette, mode, locale);
      await pantalla(`/calendari?data=${dia}&vista=llista`, coordinador, width, palette, mode, locale);
      await clic("main > div:first-child > button");
      await espera("!!document.querySelector('dialog[open] #nova-titol')", "nova reserva traduïda");
      await revisa(locale, `${palette}${mode === "fosc" ? "-dark" : ""}`);
      await tecla("Escape", "Escape", 27);
      await espera("!document.querySelector('dialog[open]')", "tancar nova reserva traduïda");
      await pantalla("/analisi", responsable, width, palette, mode, locale);
    }
  }
  process.stderr.write("Accés, administració i avisos: ca/es/en a 1440/390/360px.\n");
  for (const [i, locale] of IDIOMES.entries()) for (const width of MIDES) {
    const mode = i === 1 ? "fosc" : "clar";
    for (const path of ["/iniciar-sessio", "/registre", "/recuperar"]) {
      await pantalla(`${path}?idioma=${locale}`, null, width, "mar-cel", mode, locale);
    }
    for (const path of ["/entitat/colors", "/entitat/idioma", "/coordinadors/convidar", "/espais/nou", "/avisos-enviats"]) {
      await pantalla(path, responsable, width, "mar-cel", mode, locale);
    }
    await pantalla("/avisos", coordinador, width, "mar-cel", mode, locale);
  }
  // Recórrer la UI real amb punter/teclat; no simular els handlers Vue.
  for (const width of MIDES) {
    await pantalla(`/calendari?data=${dia}`, coordinador, width, "mar-cel", "clar", "ca");
    await clic(".selector-vista button:nth-child(2)");
    await espera("location.search.includes('vista=llista') && !!document.querySelector('#llista-reserves-periode')", "canvi a llista");
    await revisa("ca", "mar-cel");
    await clic(".selector-vista button:first-child");
    await espera("!location.search.includes('vista=llista') && !!document.querySelector('[data-event-id]')", "tornada a graella");
    if (width < 600) {
      await clic("[data-obre-menu]");
      await espera("document.querySelector('[data-obre-menu]').getAttribute('aria-expanded') === 'true' && !!document.querySelector('#menu-mobil')", "menú obert");
      comprova(await avalua("!!document.activeElement?.closest('#menu-mobil')"), "focus inicial dins del menú");
      for (let i = 0; i < 12; i += 1) {
        await tecla("Tab", "Tab", 9);
        comprova(await avalua("!!document.activeElement?.closest('#menu-mobil')"), "Tab no surt del menú modal");
      }
      await tecla("Escape", "Escape", 27);
      await espera("!document.querySelector('#menu-mobil')", "menú tancat amb Escape");
      comprova(await avalua("document.activeElement?.matches('[data-obre-menu]')"), "Escape restaura el focus");
      await clic("[data-obre-menu]");
      await clic("[data-tanca-menu]");
      await espera("!document.querySelector('#menu-mobil')", "menú tancat amb botó");
      await clic("[data-obre-menu]");
      await clic("#menu-mobil a[href='/espais']");
      await espera("location.pathname === '/espais' && !document.querySelector('#menu-mobil')", "menú tancat en navegar");
      await pantalla(`/calendari?data=${dia}`, coordinador, width, "mar-cel", "clar", "ca");
    }
    // El primer botó primari del main és «Nova reserva», amb text visible.
    await clic("main > div:first-child > button");
    await espera("!!document.querySelector('dialog[open] #nova-titol')", "modal de nova reserva");
    comprova(await avalua("!!document.activeElement?.closest('dialog[open]')"), "focus inicial dins de la modal");
    await tecla("Tab", "Tab", 9);
    comprova(await avalua(`(() => {
      const el = document.activeElement;
      if (!el?.closest("dialog[open]")) return false;
      const s = getComputedStyle(el);
      return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
    })()`), "focus de teclat visible a la modal");
    await revisa("ca", "mar-cel");
    const abans = await api(app, "GET", `/reserves?des=${encodeURIComponent(instantMadrid(dia, "00:00"))}&fins=${encodeURIComponent(instantMadrid(dia, "23:59"))}`, undefined, coordinador.token);
    await clic("dialog[open] .modal-action button:first-child");
    await espera("!document.querySelector('dialog[open]')", "modal cancel·lada sense reservar");
    const despres = await api(app, "GET", `/reserves?des=${encodeURIComponent(instantMadrid(dia, "00:00"))}&fins=${encodeURIComponent(instantMadrid(dia, "23:59"))}`, undefined, coordinador.token);
    comprova(JSON.stringify(abans.map((r) => r.id).sort()) === JSON.stringify(despres.map((r) => r.id).sort()), "Cancel·la no crea ni esborra reserves");
    comprova(await avalua("document.activeElement?.matches('main > div:first-child > button')"), "Cancel·la restaura el focus a Nova reserva");
    await tecla("Enter", "Enter", 13);
    await espera("!!document.querySelector('dialog[open] #nova-titol')", "reobrir modal amb teclat");
    await tecla("Escape", "Escape", 27);
    await espera("!document.querySelector('dialog[open]')", "modal tancada amb Escape");
  }
  // Sis vistes estables: mateixes dades/idioma/paleta/mode, sense canviar l'app.
  await pantalla("/espais", responsable, 1440, "mar-cel", "clar", "ca");
  await captura("01-espais-escriptori.png");
  await pantalla(`/calendari?data=${dia}`, responsable, 1440, "mar-cel", "clar", "ca");
  await captura("02-calendari-escriptori.png");
  await pantalla("/analisi", responsable, 1440, "mar-cel", "clar", "ca");
  await captura("03-estadistiques-escriptori.png");
  await pantalla("/espais", responsable, 390, "mar-cel", "clar", "ca");
  await captura("04-espais-mobil.png");
  await pantalla(`/calendari?data=${dia}`, coordinador, 390, "mar-cel", "clar", "ca");
  await clic("main > div:first-child > button");
  await espera("!!document.querySelector('dialog[open] #nova-titol')", "modal per a captura");
  await captura("05-nova-reserva-mobil.png");
  await tecla("Escape", "Escape", 27);
  await pantalla("/espais", responsable, 1440, "mar-cel", "fosc", "ca");
  await captura("06-espais-fosc.png");
  comprova(errorsJS === 0, `cap excepció JavaScript no capturada (${errorsJS})`);
  comprova(errorsCSP === 0, `cap error de consola CSP (${errorsCSP})`);
  comprova(externsBloquejats === 0, `cap intent de petició fora de loopback (${externsBloquejats})`);
}

async function neteja() {
  for (const socket of sockets) socket.close();
  if (ws?.readyState === WebSocket.OPEN) {
    await envia("Browser.close").catch(() => undefined);
  }
  ws?.close();
  if (navegador && navegador.exitCode === null) {
    await Promise.race([
      new Promise((done) => navegador.once("exit", done)),
      pausa(3000),
    ]);
    if (navegador.exitCode === null) navegador.kill();
  }
  // Només el directori retornat per mkdtemp d'aquesta execució. Mai cap perfil aliè.
  if (perfil) {
    for (let i = 0; i < 12; i += 1) {
      try {
        rmSync(perfil, { recursive: true, force: true });
        perfilEliminat = true;
        break;
      } catch { await pausa(250); }
    }
    if (!perfilEliminat) {
      fallades.push("El navegador manté el perfil temporal bloquejat.");
      process.stderr.write("FALLA No s'ha pogut retirar el perfil temporal propi.\n");
    }
  }
}

async function main() {
  if (process.argv.includes("--help")) {
    process.stderr.write(
      "Ús: node tools/verificar-proposta-visual.mjs\n" +
      "Node >=22; pila local aïllada amb SMTP/Mailpit actius.\n" +
      "ESPAIS_E2E_APP=http://127.0.0.1:8090\n" +
      "ESPAIS_E2E_MAILPIT=http://127.0.0.1:18025\n" +
      "ESPAIS_E2E_NAVEGADOR=<ruta opcional Edge/Chrome/Chromium/Brave>\n" +
      "stdout: 6 PNG a artifacts/visual-proposta. stderr: resum de comprovacions.\n" +
      "Crea dades pròpies locals; no les esborra ni toca dades prèvies.\n" +
      "Paleta/idioma via API real; mode personal via localStorage. SW omès només al perfil temporal.\n",
    );
    return;
  }
  exigeix(typeof WebSocket === "function", "Cal Node >=22 amb WebSocket natiu.");
  const app = localBase(process.env.ESPAIS_E2E_APP ?? "http://127.0.0.1:8090", "ESPAIS_E2E_APP");
  const mailpit = localBase(process.env.ESPAIS_E2E_MAILPIT ?? "http://127.0.0.1:18025", "ESPAIS_E2E_MAILPIT");
  const binari = process.env.ESPAIS_E2E_NAVEGADOR ?? [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
  ].find(existsSync);
  exigeix(binari && existsSync(binari), "Cal ESPAIS_E2E_NAVEGADOR o un navegador Chromium instal·lat.");
  await api(app, "GET", "/salut");
  const salutMail = await peticio(`${mailpit}/api/v1/messages?limit=1`);
  exigeix(salutMail.ok, "Mailpit local no està disponible.");
  mkdirSync(CAPTURES, { recursive: true });
  const dades = await sembra(app, mailpit);
  await obreNavegador(binari);
  await verifica(app, dades);
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => avorta.abort());
}
try {
  await main();
} catch (error) {
  fallades.push("Execució incompleta.");
  // Sense stack, expressions CDP, cos d'API, contrasenyes, cookies o tokens.
  process.stderr.write(`ERROR ${amaga(error instanceof Error ? error.message : "Execució fallida.")}\n`);
} finally {
  await neteja();
}
if (!process.argv.includes("--help")) {
  process.stderr.write(
    `${visites} pantalles, ${comprovacions} comprovacions, ${fallades.length} fallades, ${imatges.length}/6 captures.\n` +
    "Paleta/idioma: API real de l'entitat de prova. Mode: localStorage del perfil temporal.\n",
  );
  for (const path of imatges) process.stdout.write(`${path}\n`);
}
process.exitCode = fallades.length ? 1 : 0;
