#!/usr/bin/env node
/** Captures de la landing des de l’app local (uvicorn + vite). Sense dependències noves. */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { iniciaSessio } from "./sessio-socket.mjs";

const ARREL = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = process.env.ESPAIS_LANDING_APP ?? "http://127.0.0.1:5173";
const OUT = join(ARREL, "frontend/public/landing");
const PASSWORD = "secret123";
const PORT = 9344;
const NAVEGADOR =
  process.env.ESPAIS_E2E_NAVEGADOR ??
  [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  ].find((r) => existsSync(r));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
let seq = 0;
const pendents = new Map();

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    seq += 1;
    pendents.set(seq, { resolve, reject });
    ws.send(JSON.stringify({ id: seq, method, params }));
  });
}

async function ev(expression) {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
}

async function waitFor(expression, label, timeout = 25000) {
  const final = Date.now() + timeout;
  while (Date.now() < final) {
    try {
      if (await ev(expression)) return;
    } catch {
      /* navegació */
    }
    await sleep(200);
  }
  throw new Error(`temps exhaurit: ${label}`);
}

async function go(url) {
  await send("Page.navigate", { url });
  await sleep(400);
  await waitFor("document.readyState === 'complete'", "càrrega");
}

async function mida(ampx, altura, mobil = false) {
  await send("Emulation.setDeviceMetricsOverride", {
    width: ampx,
    height: altura,
    deviceScaleFactor: 1,
    mobile: mobil,
  });
}

async function obreSessio(email) {
  const resposta = await iniciaSessio(APP, email, PASSWORD);
  if (resposta.status !== 200 || !resposta.json?.token) {
    throw new Error(`no s’ha pogut iniciar sessió (${resposta.status})`);
  }
  const vista = resposta.json;
  const desada = {
    token: vista.token,
    entityId: vista.entity_id,
    entityName: vista.entity_name,
    userName: vista.user_name,
    role: vista.role,
    typology: vista.typology,
    palette: vista.palette,
    locale: vista.locale,
  };
  await go(`${APP}/`);
  await ev(`localStorage.setItem("espais.sessio", ${JSON.stringify(JSON.stringify(desada))})`);
}

async function comprovarPeu() {
  const text = String(await ev("document.querySelector('footer')?.innerText || ''"));
  if (!text.includes("Eduard Farinyes") || /codi obert|ús intern/i.test(text)) {
    throw new Error(`peu inesperat: ${text}`);
  }
}

async function desarCaptura(nom) {
  await comprovarPeu();
  await ev("window.scrollTo(0, 0); document.querySelector('main')?.scrollTo?.(0,0); true");
  await sleep(400);
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  const ruta = join(OUT, nom);
  writeFileSync(ruta, Buffer.from(shot.data, "base64"));
  console.log("captura", ruta);
}

async function surt() {
  await ev("localStorage.removeItem('espais.sessio'); true");
}

async function main() {
  if (!NAVEGADOR) {
    console.error("Cal Chrome o Brave.");
    process.exit(2);
  }
  mkdirSync(OUT, { recursive: true });

  const chrome = spawn(
    NAVEGADOR,
    [
      `--remote-debugging-port=${PORT}`,
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=900,1400",
    ],
    { stdio: "ignore" },
  );

  await sleep(1200);
  let target;
  for (let i = 0; i < 100 && !target; i += 1) {
    target = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })
      .then((r) => r.json())
      .catch(() => null);
    if (!target) await sleep(150);
  }
  if (!target) throw new Error("no s’ha pogut obrir el navegador headless");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (!msg.id) return;
    const p = pendents.get(msg.id);
    pendents.delete(msg.id);
    if (msg.error) p.reject(new Error(msg.error.message));
    else p.resolve(msg.result);
  });
  await send("Runtime.enable");
  await send("Page.enable");

  await mida(768, 1400, false);

  await obreSessio("rita.landing@example.com");
  await go(`${APP}/espais`);
  await waitFor("!!document.querySelector('#contingut')", "espais");
  await desarCaptura("espais.png");

  await go(`${APP}/analisi`);
  await waitFor("!!document.querySelector('#contingut')", "analisi");
  await desarCaptura("analisi.png");

  await surt();
  await obreSessio("carla.landing@example.com");
  await go(`${APP}/calendari`);
  await waitFor("!!document.querySelector('.calendari-espais')", "calendari", 35000);
  await ev(`(() => {
    const item = [...document.querySelectorAll(".sx__view-selection-item, button")].find((el) =>
      (el.textContent || "").includes("Setmana"),
    );
    item?.click();
    return true;
  })()`);
  await sleep(800);
  await ev(`(() => {
    const reserva = document.querySelector(".sx__time-grid-event");
    reserva?.scrollIntoView({ block: "center" });
    return !!reserva;
  })()`);
  await sleep(400);
  await desarCaptura("calendari.png");

  await go(`${APP}/avisos`);
  await waitFor("!!document.querySelector('#contingut')", "avisos");
  await desarCaptura("avisos.png");

  chrome.kill();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});