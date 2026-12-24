(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const steps = chapters.flat();
  const drawer = $("#drawer");
  const viewer = $("#viewer");
  const viewport = $("#viewport");
  const screen = $("#screen");
  const player = $("video");
  const compact = matchMedia("(max-width: 1250px)");
  const narrow = matchMedia("(max-width: 660px)");
  let lang, current, section, hints, zones;
  let scale = 1;
  let detail = null;

  const hash = (id, locale = lang) => `#${locale}/${id}`;
  const ui = () => languages[lang].ui;
  const number = i => {
    const badge = document.createElement("span");
    badge.className = "number";
    badge.textContent = i + 1;
    return badge;
  };

  function mark(node, index) {
    const [x, y, w, h] = zones[index];
    Object.assign(node.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
    node.classList.toggle("right", x < 11);
    node.dataset.n = index + 1;
  }

  function highlight(index) {
    mark($("#picture .mark"), index);
    all("#points button").forEach((button, i) => button.classList.toggle("selected", index === i));
  }

  function hintRow([label, text], i) {
    const row = document.createElement("li");
    const button = document.createElement("button");
    const copy = document.createElement("span");
    const heading = document.createElement("strong");
    heading.textContent = label;
    copy.append(heading, text);
    button.append(number(i), copy);
    button.title = ui().focus;
    button.setAttribute("aria-haspopup", "dialog");
    button.onpointerenter = button.onfocus = () => highlight(i);
    button.onclick = () => showImage(i);
    row.append(button);
    return row;
  }

  function drawMenu() {
    $("#chapters").replaceChildren(...languages[lang].sections.map((text, i) => {
      const link = document.createElement("a");
      link.href = hash(chapters[i][0]);
      link.append(number(i), text);
      if (i === section) link.setAttribute("aria-current", "step");
      link.onclick = () => {
        drawer.close();
        if (current === chapters[i][0]) focusTitle();
      };
      return link;
    }));
  }

  function focusTitle() {
    $("#title").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function chapterPosition() {
    const group = chapters[section];
    const pos = `${group.indexOf(current) + 1}/${group.length}`;
    $("#chapter-step").textContent = narrow.matches
      ? (group.length > 1 ? pos : "")
      : languages[lang].sections[section] + (group.length > 1 ? ` · ${pos}` : "");
  }

  function render() {
    const [locale, id] = location.hash.slice(1).split("/");
    if (viewer.open) viewer.close();
    drawer.close();
    lang = Object.hasOwn(languages, locale) ? locale : "ca";
    current = steps.includes(id) ? id : steps[0];
    section = chapters.findIndex(group => group.includes(current));
    zones = frames[current][lang] || frames[current];
    const [title, lead, ...points] = languages[lang].steps[current];
    hints = points;
    const index = steps.indexOf(current);
    const last = index === steps.length - 1;

    document.documentElement.lang = lang;
    document.title = `${title} · Espais`;
    all("[data-text]").forEach(el => { el.textContent = ui()[el.dataset.text]; });
    all("[data-label]").forEach(el => {
      el.title = ui()[el.dataset.label];
      el.setAttribute("aria-label", el.title);
    });
    all("#languages button").forEach(b => b.setAttribute("aria-pressed", String(b.value === lang)));
    $("#title").textContent = title;
    $("#lead").textContent = lead;
    $("#position").textContent = `${ui().step} ${index + 1} ${ui().of} ${steps.length}`;
    $("#meter").max = steps.length;
    $("#meter").value = index + 1;
    $("#prev").disabled = index === 0;
    $("#next span").textContent = last ? ui().restart : ui().next;
    $("#next use").setAttribute("href", last ? "#again" : "#arrow");
    drawMenu();
    chapterPosition();
    screen.alt = `${ui().screen}: ${title}`;
    screen.src = `media/${lang}/${current}.png`;
    $("#watch").hidden = !languages[lang].videos[current];
    $("#points").replaceChildren(...points.map(hintRow));
    highlight(0);
  }

  // Calcula la mida sobre la imatge sencera; la guia mai no retalla la captura original.
  function resizeImage(amount, centre) {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const big = $("#big");
    const ratio = screen.naturalWidth / screen.naturalHeight;
    const fitWidth = Math.min(width, height * ratio);
    const [x, y] = centre || [
      (viewport.scrollLeft + Math.min(width, big.clientWidth) / 2) / big.clientWidth,
      (viewport.scrollTop + Math.min(height, big.clientHeight) / 2) / big.clientHeight
    ];
    scale = Math.min(7, Math.max(1, amount));
    big.style.width = `${fitWidth * scale}px`;
    big.style.height = `${fitWidth * scale / ratio}px`;
    viewport.scrollLeft = x * big.clientWidth - width / 2;
    viewport.scrollTop = y * big.clientHeight - height / 2;
    $("#smaller").disabled = scale <= 1;
    $("#larger").disabled = scale >= 7;
  }

  function centreImage() {
    if (detail === null) return resizeImage(1, [.5, .5]);
    const [left, top, w, h] = zones[detail];
    const available = viewport.clientWidth;
    const fit = Math.min(available, viewport.clientHeight * screen.naturalWidth / screen.naturalHeight);
    const width = Math.min(screen.naturalWidth * 1.2, Math.max(available * .92 / (w / 100), 940));
    resizeImage(width / fit, [(left + w / 2) / 100, (top + h / 2) / 100]);
  }

  function openViewer(video, caption) {
    $("#viewer-title").textContent = $("#title").textContent;
    $("#caption").textContent = caption;
    viewport.hidden = $("#zoom").hidden = video;
    player.hidden = !video;
    viewer.showModal();
  }

  async function showImage(index = null) {
    const image = $("#big img");
    const outline = $("#big .mark");
    detail = index;
    outline.hidden = index === null;
    if (index !== null) mark(outline, index);
    const src = screen.src;
    image.src = src;
    image.alt = screen.alt;
    try {
      await image.decode();
    } catch {
      if (screen.src === src) screen.alt = ui().error;
      return;
    }
    if (viewer.open || screen.src !== src) return;
    openViewer(false, index === null ? $("#lead").textContent : hints[index].join(" · "));
    centreImage();
  }

  $("#watch").onclick = () => {
    const film = current === "reserva" ? "reserva" : "avis";
    player.src = `media/${lang}-${film}.mp4`;
    player.setAttribute("aria-label", $("#title").textContent);
    player.setAttribute("aria-describedby", "caption");
    openViewer(true, languages[lang].videos[current]);
    player.play().catch(() => { /* El navegador pot requerir que es premi el seu control de reproducció. */ });
  };
  player.onerror = () => { if (player.hasAttribute("src")) $("#caption").textContent = ui().error; };
  viewer.onclose = () => {
    if (player.hasAttribute("src")) {
      player.pause();
      player.removeAttribute("src");
      player.load();
    }
  };
  $("#picture").onclick = $("#enlarge").onclick = () => showImage();
  $("#larger").onclick = () => resizeImage(scale * 1.5);
  $("#smaller").onclick = () => resizeImage(scale / 1.5);
  $("#fit").onclick = () => resizeImage(1, [.5, .5]);
  window.addEventListener("resize", () => { if (viewer.open && !viewport.hidden) centreImage(); });
  all(".close").forEach(b => { b.onclick = () => b.closest("dialog").close(); });
  all("dialog").forEach(d => d.addEventListener("click", e => {
    if (e.target !== d) return;
    const box = d.getBoundingClientRect();
    if (e.clientX < box.left || e.clientY < box.top || e.clientX > box.right || e.clientY > box.bottom) d.close();
  }));

  function placeMenu() {
    const panel = compact.matches ? drawer : $("aside");
    if (!compact.matches) drawer.close();
    panel.append($("#index"));
  }
  $("#open-index").onclick = () => {
    drawer.showModal();
    $("#chapters [aria-current]").focus();
  };
  compact.addEventListener("change", placeMenu);
  narrow.addEventListener("change", chapterPosition);
  $(".skip").onclick = event => { event.preventDefault(); focusTitle(); };
  all("#languages button").forEach(b => { b.onclick = () => { location.hash = hash(current, b.value); }; });
  function move(delta) {
    const next = steps[steps.indexOf(current) + delta];
    if (next) location.hash = hash(next);
  }
  $("#prev").onclick = () => move(-1);
  $("#next").onclick = () => {
    if (current === steps.at(-1)) location.hash = hash(steps[0]);
    else move(1);
  };
  window.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || viewer.open || drawer.open) return;
    if (event.key === "ArrowRight") move(1);
    if (event.key === "ArrowLeft") move(-1);
  });
  window.addEventListener("hashchange", () => { render(); focusTitle(); });
  placeMenu();
  render();
})();
