(() => {
const lvls = [...document.querySelectorAll(".lvl")];
const dots = [...document.querySelectorAll(".dot")];
const fill = document.getElementById("fill");
let opened = 0;      // how many projects have been opened (in order)
let current = 0;     // project currently shown (1-3), 0 = none
const fillAt = [16.67, 50, 83.33];

function sparkle(el) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("i");
    s.className = "spark";
    s.textContent = "✦";
    s.style.setProperty("--a", i * 45 + "deg");
    el.append(s);
    setTimeout(() => s.remove(), 900);
  }
}

function refresh() {
  lvls.forEach((card, i) => {
    const n = i + 1;
    const locked = n > opened + 1;
    const done = n <= opened;
    card.classList.toggle("is-locked", locked);
    card.classList.toggle("is-ready", !locked && !done);
    card.classList.toggle("is-done", done);
    card.classList.toggle("is-current", n === current);
    card.setAttribute("aria-disabled", locked);
    card.title = locked ? (window.AZ && document.documentElement.lang === "az" ? AZ.lock_msg : "Open the previous project first") : "";
  });
  dots.forEach((d, i) => d.classList.toggle("on", i <= opened));
  fill.style.width = fillAt[Math.min(opened, 2)] + "%";
  document.getElementById("prog").textContent = Math.min(opened, 3) + "/3";
}

function show(n) {
  if (n > opened + 1) return;                       // still locked
  document.querySelectorAll(".pdetail").forEach(p => p.hidden = true);
  const panel = document.getElementById("proj" + n);
  panel.hidden = false;
  panel.classList.remove("show"); void panel.offsetWidth; panel.classList.add("show");
  current = n;
  if (n === opened + 1) {                           // first time opening: unlock the next one
    opened = n;
    const next = lvls[n];
    if (next) { next.classList.add("just"); sparkle(next); setTimeout(() => next.classList.remove("just"), 1200); }
  }
  document.getElementById("done").hidden = opened < 3;
  refresh();
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => show(+b.dataset.open)));

// tabs inside each project
document.querySelectorAll(".pdetail").forEach(panel => {
  const tabs = [...panel.querySelectorAll(".tab")];
  const bodies = [...panel.querySelectorAll(".tabpanel")];
  tabs.forEach((t, i) => t.addEventListener("click", () => {
    tabs.forEach((x, j) => x.setAttribute("aria-selected", j === i));
    bodies.forEach((x, j) => x.hidden = j !== i);
  }));
});
refresh();
})();