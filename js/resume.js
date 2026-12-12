(() => {
const W = 720, H = 480, LAND_MS = 700, START = { x: 360, y: 90 };
const canvas = document.getElementById("game");
const g = canvas.getContext("2d");
const $ = id => document.getElementById(id);
const lang = () => (typeof LANG !== "undefined" && LANG === "az") ? "az" : "en";
const tr = (en, az) => lang() === "az" ? az : en;
const pick = pair => pair[lang() === "az" ? 1 : 0];

const PLANETS = [
  { id: 1, x: 100, y: 105, r: 32, color: "#ff8fa3", icon: "🏫", name: ["School", "Məktəb"],
    title: ["School No. 215", "Orta məktəb № 215"],
    text: ["Where I built the academic foundation for university. I finished school with a university entrance score of 644.", "Universitet üçün akademik təməli burada qoydum. Məktəbi 644 qəbul balı ilə bitirdim."], tags: [] },
  { id: 2, x: 620, y: 100, r: 34, color: "#a99bff", icon: "🎓", name: ["ADA", "ADA"],
    title: ["ADA University", "ADA Universiteti"],
    text: ["Bachelor's in Information Technology: programming, information systems, problem solving and computational thinking. Languages: English (C1).", "İnformasiya Texnologiyaları üzrə bakalavr: proqramlaşdırma, informasiya sistemləri, problem həlli və hesablama təfəkkürü. Dillər: ingilis dili (C1)."], tags: ["IT", "English C1"] },
  { id: 3, x: 360, y: 245, r: 40, color: "#ffe6a7", icon: "🤖", ring: true, name: ["DIV Academy", "DIV Academy"],
    title: ["AI Engineering at DIV Academy", "DIV Academy-də AI Engineering"],
    text: ["Python, Excel, JavaScript and machine learning, together with neural networks and data science.", "Python, Excel, JavaScript və maşın öyrənməsi, bununla yanaşı neyron şəbəkələri və data science."], tags: ["scikit-learn", "NumPy", "pandas", "Matplotlib", "Seaborn", "Jupyter"] },
  { id: 4, x: 110, y: 385, r: 32, color: "#7be0c3", icon: "📊", name: ["Data", "Data"],
    title: ["Data and databases", "Data və verilənlər bazası"],
    text: ["Cleaning, exploring and visualising data with Python and Excel, and asking precise questions with SQL and PostgreSQL.", "Python və Excel ilə datanın təmizlənməsi, təhlili və vizuallaşdırılması; SQL və PostgreSQL ilə dəqiq suallar vermək."], tags: ["pandas", "Excel", "SQL", "PostgreSQL"] },
  { id: 5, x: 615, y: 385, r: 34, color: "#ff9f6e", icon: "⚙️", name: ["Projects", "Layihələr"],
    title: ["Projects and teamwork", "Layihələr və komanda işi"],
    text: ["I led teams on logic gates built on a breadboard, an Hour of AI coding session for children, and a LEGO EV3 line follower.", "Breadboard üzərində məntiq qapıları, uşaqlar üçün Hour of AI kodlaşdırma seansı və LEGO EV3 xətt izləyici layihələrində komandalara rəhbərlik etdim."], tags: ["Leadership", "LEGO EV3", "MakeCode", "Teamwork"] },
  { id: 6, x: 360, y: 420, r: 30, color: "#c9a7ff", icon: "🧠", name: ["Future", "Gələcək"],
    title: ["Now learning and next goals", "Hazırda öyrəndiklərim və hədəflərim"],
    text: ["I am studying deep learning and neural networks. My goal is to become an AI Engineer and build AI-powered applications that solve real problems.", "Dərin öyrənmə və neyron şəbəkələrini öyrənirəm. Məqsədim AI Engineer olmaq və real problemləri həll edən AI əsaslı tətbiqlər qurmaqdır."], tags: ["Deep learning", "Neural networks", "AI Engineer"] }
];

const stars = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .3, p: Math.random() * 6 }));
let ship, ast, dust, found = new Set(), score = 0, shields = 3, dustCount = 0;
let running = false, paused = false, ovState = "ready", revealAll = false;
let dock = 0, dockTarget = null, last = 0, current = null;
const keys = {}, padKeys = {}, pointer = { on: false, x: 0, y: 0 };

function world() {
  ship = { x: START.x, y: START.y, vx: 0, vy: 0, a: Math.PI / 2, invul: 0, thrust: 0 };
  ast = [[200, 310, .9, .5], [520, 250, -.8, .6], [250, 180, .7, -.6], [480, 170, -.6, -.7], [170, 250, .5, .8]]
    .map(([x, y, vx, vy], i) => ({ x, y, vx, vy, r: 13 + (i % 3) * 3, rot: i }));
  dust = [];
  while (dust.length < 14) {
    const x = 30 + Math.random() * (W - 60), y = 30 + Math.random() * (H - 60);
    if (PLANETS.some(p => Math.hypot(p.x - x, p.y - y) < p.r + 45)) continue;
    if (Math.hypot(START.x - x, START.y - y) < 50) continue;
    dust.push({ x, y, p: Math.random() * 6 });
  }
}

function newGame() {
  found = new Set(); score = 0; shields = 3; dustCount = 0; revealAll = false;
  world(); running = true; paused = false; dock = 0; dockTarget = null;
  PLANETS.forEach(p => p.cool = 0);
  $("overlay").hidden = true; $("planet").hidden = true;
  say(tr("Fly to a planet and hold still near it to land.", "Planetə uç və yaxınlığında dayanıb eniş et."));
  hud(); renderLog(); renderResume();
}

function say(m) { $("message").textContent = m; }
function hud() {
  $("score").textContent = score; $("count").textContent = found.size + "/6";
  $("shield").textContent = "🛡".repeat(shields) || "0"; $("dust").textContent = dustCount;
}

// ---------- input ----------
const KEYMAP = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", w: "u", s: "d", a: "l", d: "r" };
const nearPlanet = () => PLANETS.find(p => Math.hypot(p.x - ship.x, p.y - ship.y) < p.r + 36 && p.cool <= 0);
addEventListener("keydown", e => {
  if (!running || paused) return;
  const k = KEYMAP[e.key] || KEYMAP[e.key.toLowerCase()];
  if (k) { keys[k] = true; e.preventDefault(); }
  if ((e.key === " " || e.key === "Enter") && nearPlanet()) { e.preventDefault(); openPlanet(nearPlanet()); }
  else if (e.key === " " && !e.target.closest("button")) e.preventDefault();
});
addEventListener("keyup", e => { const k = KEYMAP[e.key] || KEYMAP[e.key.toLowerCase()]; if (k) keys[k] = false; });
addEventListener("blur", () => { Object.keys(keys).forEach(k => keys[k] = false); pointer.on = false; });

document.querySelectorAll("[data-key]").forEach(b => {
  const k = KEYMAP[b.dataset.key];
  b.addEventListener("pointerdown", e => { e.preventDefault(); padKeys[k] = true; });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => padKeys[k] = false));
  b.addEventListener("contextmenu", e => e.preventDefault());
});
const toWorld = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
canvas.addEventListener("pointerdown", e => { Object.assign(pointer, toWorld(e), { on: true }); canvas.setPointerCapture?.(e.pointerId); });
canvas.addEventListener("pointermove", e => { if (pointer.on) Object.assign(pointer, toWorld(e)); });
["pointerup", "pointercancel"].forEach(ev => canvas.addEventListener(ev, () => pointer.on = false));

// ---------- simulation ----------
function step(dt) {
  let ix = (keys.r || padKeys.r ? 1 : 0) - (keys.l || padKeys.l ? 1 : 0);
  let iy = (keys.d || padKeys.d ? 1 : 0) - (keys.u || padKeys.u ? 1 : 0);
  if (pointer.on) {
    const dx = pointer.x - ship.x, dy = pointer.y - ship.y, d = Math.hypot(dx, dy);
    if (d > 10) { const f = Math.min(d / 70, 1); ix = dx / d * f; iy = dy / d * f; }
  }
  const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
  ship.vx += ix * .3 * dt; ship.vy += iy * .3 * dt;
  const fr = Math.pow(.96, dt); ship.vx *= fr; ship.vy *= fr;
  const sp = Math.hypot(ship.vx, ship.vy);
  if (sp > 3.8) { ship.vx *= 3.8 / sp; ship.vy *= 3.8 / sp; }
  ship.thrust = Math.min(1, len);
  if (sp > .25) ship.a = Math.atan2(ship.vy, ship.vx);
  ship.x += ship.vx * dt; ship.y += ship.vy * dt;
  if (ship.x < 14 || ship.x > W - 14) { ship.x = Math.max(14, Math.min(W - 14, ship.x)); ship.vx *= -.5; }
  if (ship.y < 14 || ship.y > H - 14) { ship.y = Math.max(14, Math.min(H - 14, ship.y)); ship.vy *= -.5; }
  ship.invul -= dt * 16.667;

  ast.forEach(a => {
    a.x += a.vx * dt; a.y += a.vy * dt; a.rot += .01 * dt;
    if (a.x < a.r || a.x > W - a.r) a.vx *= -1;
    if (a.y < a.r || a.y > H - a.r) a.vy *= -1;
    if (ship.invul <= 0 && Math.hypot(a.x - ship.x, a.y - ship.y) < a.r + 9) hurt();
  });
  dust = dust.filter(d => {
    if (Math.hypot(d.x - ship.x, d.y - ship.y) > 17) return true;
    dustCount++; score += 10; hud(); return false;
  });
  PLANETS.forEach(p => p.cool = Math.max(0, p.cool - dt * 16.667));
  const near = nearPlanet();
  if (near !== dockTarget) { dockTarget = near || null; dock = 0; }
  if (near) { dock += dt * 16.667; if (dock >= LAND_MS) openPlanet(near); } else dock = 0;
}

function hurt() {
  shields--; ship.invul = 1500;
  ship.x = START.x; ship.y = START.y; ship.vx = ship.vy = 0;
  if (shields <= 0) { shields = 3; score = Math.max(0, score - 30); say(tr("Ship repaired. Back to base!", "Gəmi təmir olundu. Bazaya qayıtdıq!")); }
  else say(tr("Asteroid hit! Back to base.", "Asteroid dəydi! Bazaya qayıtdıq."));
  hud();
}

// ---------- planets and resume ----------
function openPlanet(p) {
  paused = true; current = p; dock = 0;
  Object.keys(keys).forEach(k => keys[k] = false); Object.keys(padKeys).forEach(k => padKeys[k] = false); pointer.on = false;
  renderPanel(); $("planet").hidden = false;
}
function renderPanel() {
  if (!current) return;
  const p = current;
  $("pIcon").textContent = p.icon;
  $("pEyebrow").textContent = tr("Planet ", "Planet ") + p.id + " · " + pick(p.name);
  $("pTitle").textContent = pick(p.title);
  $("pText").textContent = pick(p.text);
  $("pTags").replaceChildren(...p.tags.map(t => Object.assign(document.createElement("li"), { textContent: t })));
  $("pBtn").textContent = found.has(p.id) ? tr("Take off 🚀", "Havaya qalx 🚀") : tr("Add to my resume and take off 🚀", "CV-yə əlavə et və havaya qalx 🚀");
}
$("pBtn").addEventListener("click", () => {
  const p = current;
  if (!found.has(p.id)) { found.add(p.id); score += 100; renderLog(); renderResume(); say(pick(p.name) + tr(" added to my resume!", " CV-yə əlavə olundu!")); }
  $("planet").hidden = true; current = null;
  const a = Math.atan2(ship.y - p.y, ship.x - p.x);
  ship.x = p.x + Math.cos(a) * (p.r + 60); ship.y = p.y + Math.sin(a) * (p.r + 60);
  ship.x = Math.max(20, Math.min(W - 20, ship.x)); ship.y = Math.max(20, Math.min(H - 20, ship.y));
  ship.vx = ship.vy = 0; p.cool = 2500; paused = false; hud();
  if (found.size === 6) finish();
});
function finish() {
  running = false; ovState = "won";
  score += shields * 50 + dustCount * 5; hud();
  setOverlay(); $("overlay").hidden = false;
}
function setOverlay() {
  if (ovState === "won") {
    $("overlayTitle").textContent = tr("Resume complete! 🎉", "CV tamamlandı! 🎉");
    $("overlayText").textContent = tr(`You landed on every planet. Final score: ${score}. My full resume is below.`, `Bütün planetlərə endin. Yekun xal: ${score}. Tam CV-m aşağıdadır.`);
    $("play").textContent = tr("Fly again", "Yenidən uç");
  } else {
    $("overlayTitle").textContent = tr("Ready for takeoff?", "Uçuşa hazırsan?");
    $("overlayText").textContent = tr("Fly with the arrow keys, WASD, the buttons below, or hold your finger or mouse on the screen. Stay near a planet to land (Space lands instantly).", "Ox düymələri, WASD, aşağıdakı düymələr və ya ekranda barmağını/siçanı basıb saxlayaraq uç. Planetin yanında dayan, eniş edəcəksən (Space dərhal enir).");
    $("play").textContent = tr("Launch 🚀", "Start 🚀");
  }
}
function renderLog() {
  $("log").replaceChildren(...PLANETS.map(p => {
    const li = document.createElement("li");
    li.className = found.has(p.id) ? "on" : "";
    li.textContent = (found.has(p.id) ? "✓ " : p.icon + " ") + pick(p.name);
    return li;
  }));
}
function renderResume() {
  const show = PLANETS.filter(p => revealAll || found.has(p.id));
  $("resume").hidden = show.length === 0;
  $("cards").replaceChildren(...show.map(p => {
    const a = document.createElement("article");
    a.className = "card";
    a.innerHTML = `<span class="ico">${p.icon}</span><h3></h3><p class="muted"></p>${p.tags.length ? '<ul class="tags">' + p.tags.map(t => `<li>${t}</li>`).join("") + "</ul>" : ""}`;
    a.querySelector("h3").textContent = pick(p.title);
    a.querySelector("p").textContent = pick(p.text);
    a.classList.add("reveal", "in");
    return a;
  }));
}

// ---------- drawing ----------
function draw(t) {
  g.fillStyle = "#0e0b1f"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#f3efff";
  stars.forEach(s => { g.globalAlpha = .3 + .4 * Math.sin(t / 900 + s.p); g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); });
  g.globalAlpha = 1;
  dust.forEach(d => { g.font = "16px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffe6a7"; g.fillText("✦", d.x, d.y + Math.sin(t / 400 + d.p) * 3); });
  PLANETS.forEach(p => drawPlanet(p, t));
  ast.forEach(a => drawAsteroid(a));
  if (ship) drawShip(t);
}
function drawPlanet(p, t) {
  const done = found.has(p.id);
  if (!done) { g.strokeStyle = p.color; g.globalAlpha = .25 + .2 * Math.sin(t / 400 + p.id); g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, p.r + 10 + Math.sin(t / 400 + p.id) * 3, 0, 7); g.stroke(); g.globalAlpha = 1; }
  if (p.ring) { g.strokeStyle = "rgba(255,230,167,.6)"; g.lineWidth = 4; g.beginPath(); g.ellipse(p.x, p.y, p.r + 22, 11, -.3, 0, 7); g.stroke(); }
  const gr = g.createRadialGradient(p.x - p.r / 3, p.y - p.r / 3, 4, p.x, p.y, p.r);
  gr.addColorStop(0, "#ffffff"); gr.addColorStop(.25, p.color); gr.addColorStop(1, "#2b2160");
  g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  if (done) { g.strokeStyle = "#ffe6a7"; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, p.r + 3, 0, 7); g.stroke(); }
  g.font = p.r * .9 + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000";
  g.fillText(p.icon, p.x, p.y + 2);
  g.font = "700 13px Manrope, sans-serif"; g.fillStyle = done ? "#ffe6a7" : "#f3efff";
  g.fillText((done ? "✓ " : "") + pick(p.name), p.x, p.y + p.r + 18);
  if (dockTarget === p && running && !paused) {
    g.strokeStyle = "#ff8fa3"; g.lineWidth = 5; g.lineCap = "round";
    g.beginPath(); g.arc(p.x, p.y, p.r + 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(dock / LAND_MS, 1)); g.stroke();
  }
}
function drawAsteroid(a) {
  g.save(); g.translate(a.x, a.y); g.rotate(a.rot);
  g.fillStyle = "#7a6fb3"; g.strokeStyle = "#a99bff"; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i < 9; i++) { const ang = i / 9 * 6.283, rr = a.r * (.8 + .25 * Math.sin(i * 2.3 + a.r)); g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a4f94"; g.beginPath(); g.arc(-a.r / 3, -a.r / 4, a.r / 4, 0, 7); g.fill(); g.beginPath(); g.arc(a.r / 4, a.r / 3, a.r / 5, 0, 7); g.fill();
  g.restore();
}
function drawShip(t) {
  if (ship.invul > 0 && Math.floor(t / 100) % 2) return;
  g.save(); g.translate(ship.x, ship.y); g.rotate(ship.a + Math.PI / 2);
  if (ship.thrust > .1) { g.fillStyle = "#ffb347"; g.beginPath(); g.moveTo(-5, 12); g.lineTo(0, 22 + Math.random() * 8); g.lineTo(5, 12); g.fill(); }
  g.fillStyle = "#ff8fa3"; g.beginPath(); g.moveTo(-8, 6); g.lineTo(-15, 15); g.lineTo(-6, 12); g.fill(); g.beginPath(); g.moveTo(8, 6); g.lineTo(15, 15); g.lineTo(6, 12); g.fill();
  g.fillStyle = "#f3efff"; g.beginPath(); g.moveTo(0, -17); g.quadraticCurveTo(11, -4, 8, 13); g.lineTo(-8, 13); g.quadraticCurveTo(-11, -4, 0, -17); g.fill();
  g.fillStyle = "#9fc7b0"; g.beginPath(); g.arc(0, -3, 5, 0, 7); g.fill();
  g.fillStyle = "#c7325f"; g.font = "7px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("♥♥", 0, -3);
  g.restore();
}

function frame(ts) {
  const dt = Math.min((ts - last) / 16.667 || 1, 2.5); last = ts;
  if (running && !paused) step(dt);
  draw(ts);
  requestAnimationFrame(frame);
}

// ---------- wiring ----------
$("play").addEventListener("click", () => { ovState = "ready"; newGame(); });
$("showAll").addEventListener("click", () => { revealAll = true; renderResume(); $("resume").scrollIntoView({ behavior: "smooth" }); });
$("lang").addEventListener("click", () => setTimeout(() => { setOverlay(); renderLog(); renderResume(); renderPanel(); if (!running && ovState === "ready") say(""); }, 0));
world(); setOverlay(); renderLog(); hud();
requestAnimationFrame(frame);
})();