// Scroll-linked motion shared by every page. Everything here respects "reduce motion".
export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const listeners = new Set();
let queued = false;
function frame() {
  queued = false;
  const y = window.scrollY;
  for (const fn of listeners) fn(y);
}
function schedule() {
  if (!queued) { queued = true; requestAnimationFrame(frame); }
}
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);

/** Calls fn(scrollY) once per animation frame while the page scrolls or resizes. */
export function onScrollFrame(fn) {
  listeners.add(fn);
  fn(window.scrollY);
}

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export { clamp };

/** Progress line at the top and a solid header once the page has scrolled. */
export function initChrome() {
  const bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const header = document.getElementById("site-header");
  onScrollFrame((y) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
    if (header) header.classList.toggle("is-scrolled", y > 8);
  });
}

/** Headlines marked data-lines slide up line by line when they come into view. */
export function initLines() {
  const nodes = document.querySelectorAll("[data-lines]");
  nodes.forEach((n) => n.querySelectorAll(".line").forEach((l, i) => l.style.setProperty("--i", i)));
  if (reduced || !("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: 0.2 });
  nodes.forEach((n) => (n.hasAttribute("data-now") ? requestAnimationFrame(() => setTimeout(() => n.classList.add("in"), 80)) : io.observe(n)));
}

/** Endless text strips that move with the scroll and drift on their own. */
export function initMarquee(root) {
  if (!root) return;
  const rows = [...root.querySelectorAll(".marquee__row")];
  if (reduced) { root.classList.add("marquee--static"); return; }
  const state = rows.map((row) => {
    const unit = row.querySelector(".marquee__unit");
    unit.setAttribute("aria-hidden", row.dataset.hidden === "true" ? "true" : "false");
    return { row, unit, dir: Number(row.dataset.dir) || 1, phase: 0, w: 1 };
  });
  const build = () => {
    for (const s of state) {
      [...s.row.querySelectorAll(".marquee__unit[data-clone]")].forEach((c) => c.remove());
      s.w = s.unit.getBoundingClientRect().width || 1;
      const copies = Math.ceil((window.innerWidth * 2) / s.w) + 1;
      for (let i = 0; i < copies; i++) {
        const c = s.unit.cloneNode(true);
        c.setAttribute("data-clone", "");
        c.setAttribute("aria-hidden", "true");
        s.row.append(c);
      }
    }
  };
  build();
  window.addEventListener("resize", build);
  let last = performance.now(), lastY = window.scrollY, visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(root);
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const dy = window.scrollY - lastY;
    lastY = window.scrollY;
    if (visible) {
      for (const s of state) {
        s.phase = (s.phase + s.dir * (dt * 36 + dy * 0.9)) % s.w;
        const x = s.phase > 0 ? s.phase - s.w : s.phase;
        s.row.style.transform = `translate3d(${x}px,0,0)`;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Splits the text into words and lights them up one by one as the section scrolls past. */
export function initStatement(el) {
  if (!el) return;
  const words = el.textContent.trim().split(/\s+/);
  const hot = new Set((el.dataset.hot || "").toLowerCase().split(",").filter(Boolean));
  el.setAttribute("aria-label", words.join(" "));
  el.textContent = "";
  const spans = words.map((w, i) => {
    const s = document.createElement("span");
    s.className = "w" + (hot.has(w.toLowerCase().replace(/[^a-z]/g, "")) ? " hot" : "");
    s.setAttribute("aria-hidden", "true");
    s.textContent = w;
    el.append(s, i < words.length - 1 ? " " : "");
    return s;
  });
  if (reduced) { spans.forEach((s) => s.classList.add("on")); return; }
  onScrollFrame(() => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.82 - r.top) / (vh * 0.45 + r.height * 0.75));
    const upto = Math.round(p * spans.length);
    spans.forEach((s, i) => s.classList.toggle("on", i < upto));
  });
}

/** Numbers with data-count tick up from zero when they scroll into view. */
export function initCounters(root = document) {
  const nodes = root.querySelectorAll("[data-count]");
  const run = (n) => {
    const target = Number(n.dataset.count);
    if (!Number.isFinite(target)) return;
    if (reduced) { n.textContent = String(target); return; }
    const start = performance.now(), dur = 1100;
    const step = (now) => {
      const t = clamp((now - start) / dur);
      n.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!("IntersectionObserver" in window)) { nodes.forEach((n) => (n.textContent = n.dataset.count)); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
  }, { threshold: 0.6 });
  nodes.forEach((n) => io.observe(n));
}

/** The list row nearest the middle of the screen lights up. */
export function initSpotlight(list) {
  if (!list || !("IntersectionObserver" in window)) return;
  const rows = [...list.children];
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle("is-active", e.isIntersecting);
  }, { rootMargin: "-42% 0px -42% 0px" });
  rows.forEach((r) => io.observe(r));
}
