// Theme toggle
const root = document.documentElement;
document.getElementById("theme").addEventListener("click", () => {
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
});

// Mobile menu
const menu = document.getElementById("menu");
const menuBtn = document.getElementById("menuBtn");
menuBtn.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  menu.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
}));

document.getElementById("year").textContent = new Date().getFullYear();

// Scroll reveal
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".section, .card, .timeline li, .pubs li").forEach(el => {
  el.classList.add("reveal");
  io.observe(el);
});

// Animated signal trace in the hero
const wave = document.getElementById("wave");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let t = 0;
function draw() {
  const W = 1200, H = 120, mid = 70;
  let d = `M0 ${mid}`;
  for (let x = 0; x <= W; x += 6) {
    const p = (x / W) * Math.PI * 2;
    let y = mid
      + Math.sin(p * 3 + t) * 10
      + Math.sin(p * 11 - t * 1.7) * 4;
    // periodic "heartbeat" spike
    const k = ((x + t * 60) % 400) - 200;
    if (k > -14 && k < 14) y -= Math.cos((k / 14) * Math.PI / 2) * 42 * (k < 0 ? 1 : -0.5);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  wave.setAttribute("d", d);
  t += 0.02;
  if (!reduce) requestAnimationFrame(draw);
}
draw();
