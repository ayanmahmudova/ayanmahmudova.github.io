const REPO_URL = "https://github.com/ayanmahmudova/ayanmahmudova.github.io";

const page = document.body.dataset.page;
const links = [["index", "Home"], ["about", "About"], ["projects", "Projects"], ["resume", "Resume"]];
const githubIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
const github = `<a class="icon-btn" href="${REPO_URL}" target="_blank" rel="noopener" aria-label="GitHub repository">${githubIcon}</a>`;

document.getElementById("nav").innerHTML = `
  <div class="container">
    <a class="logo" href="index.html">Ayan<em>.</em></a>
    <ul class="nav-links">
      ${links.map(([id, name]) => `<li><a href="${id}.html" data-i18n="nav_${id}" ${id === page ? 'aria-current="page"' : ""}>${name}</a></li>`).join("")}
      <li>${github}</li>
      <li><button class="icon-btn lang" id="lang" type="button" aria-label="Change language">AZ</button></li>
      <li><button class="icon-btn" id="theme" type="button"></button></li>
    </ul>
  </div>`;

document.getElementById("footer").innerHTML = `
  <div class="container">
    <p class="muted">© 2026 Ayan Mahmudova. </p>
    ${github}
  </div>`;

let LANG = "en";
try { LANG = localStorage.getItem("lang") || ((navigator.language || "").startsWith("az") ? "az" : "en"); } catch (e) {}

const themeButton = document.getElementById("theme");
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === "dark" ? "☀️" : "🌙";
  themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to day mode" : "Switch to night mode");
  try { localStorage.setItem("theme", theme); } catch (e) {}
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
setTheme(saved || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
themeButton.addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

const sky = document.getElementById("sky");
const ctx = sky.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let stars = [];
function resize() {
  sky.width = innerWidth;
  sky.height = innerHeight;
  stars = Array.from({ length: 70 }, () => ({
    x: Math.random() * sky.width, y: Math.random() * sky.height,
    r: Math.random() * 1.6 + 0.4, p: Math.random() * 6
  }));
}
function draw(time) {
  ctx.clearRect(0, 0, sky.width, sky.height);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--star");
  stars.forEach(s => {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time / 900 + s.p);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
  if (!still) requestAnimationFrame(draw);
}
addEventListener("resize", () => { resize(); if (still) draw(0); });
resize();
requestAnimationFrame(draw);

// ---------- Extra animations ----------
document.documentElement.classList.add("js");

// scroll progress bar
const bar = document.createElement("div");
bar.id = "progress";
document.body.prepend(bar);
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
}, { passive: true });

// reveal on scroll
const revealObserver = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll(".card, .timeline article, .stats, .marquee, .band, section > h2").forEach((el, i) => {
  el.classList.add("reveal");
  el.style.transitionDelay = (i % 3) * 90 + "ms";
  revealObserver.observe(el);
});

// typing roles on the home page
const roles = document.getElementById("roles");
if (roles) {
  const WORDS = { en: ["IT student at ADA University", "AI Engineering learner", "Python and data explorer", "Robot line-follower tamer", "Deep learning beginner"], az: ["ADA Universitetində İT tələbəsi", "AI Engineering öyrənəni", "Python və data tədqiqatçısı", "Robot xətt izləyicisi ustası", "Deep learning yeni başlayanı"] };

  let w = 0, c = 0, del = false;
  (function type() {
    const word = WORDS[LANG][w % WORDS[LANG].length];
    if (still) { roles.textContent = word; return; }
    c += del ? -1 : 1;
    roles.textContent = word.slice(0, c);
    let wait = del ? 35 : 75;
    if (!del && c === word.length) { del = true; wait = 1400; }
    else if (del && c === 0) { del = false; w = (w + 1) % WORDS[LANG].length; wait = 300; }
    setTimeout(type, wait);
  })();
}

// counting numbers
const countObserver = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  countObserver.unobserve(e.target);
  const to = +e.target.dataset.to;
  if (still) { e.target.textContent = to; return; }
  e.target.textContent = 0;
  const t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1400, 1);
    e.target.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}), { threshold: 0.6 });
document.querySelectorAll("[data-to]").forEach(el => countObserver.observe(el));

// shooting star across the night sky
if (!still) {
  const shoot = document.createElement("div");
  shoot.style.cssText = "position:fixed;z-index:0;width:120px;height:2px;pointer-events:none;opacity:0;background:linear-gradient(90deg,transparent,var(--star));border-radius:2px";
  document.body.append(shoot);
  const fire = () => {
    shoot.style.left = Math.random() * innerWidth * 0.6 + "px";
    shoot.style.top = Math.random() * innerHeight * 0.4 + "px";
    shoot.animate([
      { opacity: 0, transform: "rotate(25deg) translateX(0)" },
      { opacity: 1, offset: .2 },
      { opacity: 0, transform: "rotate(25deg) translateX(420px)" }
    ], { duration: 1100, easing: "ease-out" });
    setTimeout(fire, 5000 + Math.random() * 6000);
  };
  setTimeout(fire, 2500);
}

// ---------- AZ / EN language switch ----------
// English text lives in the HTML; Azerbaijani lives in js/lang.js (window.AZ)
const i18nEls = [...document.querySelectorAll("[data-i18n]")];
i18nEls.forEach(el => el.dataset.en = el.innerHTML);
function applyLang() {
  document.documentElement.lang = LANG;
  i18nEls.forEach(el => { const az = window.AZ && window.AZ[el.dataset.i18n]; el.innerHTML = LANG === "az" && az ? az : el.dataset.en; });
  const b = document.getElementById("lang");
  b.textContent = LANG === "az" ? "EN" : "AZ";
  b.setAttribute("aria-label", LANG === "az" ? "Switch to English" : "Azərbaycan dilinə keç");
  try { localStorage.setItem("lang", LANG); } catch (e) {}
}
document.getElementById("lang").addEventListener("click", () => { LANG = LANG === "az" ? "en" : "az"; applyLang(); });
applyLang();