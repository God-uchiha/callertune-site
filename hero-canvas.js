import { reduced, onScrollFrame } from "./motion.js";

/** A live bar-wave sound field behind the hero. It swells with scrolling and follows the pointer. */
export function initHeroCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const hero = canvas.parentElement;
  let w = 0, h = 0, raf = 0, running = false, visible = true;
  let scrollV = 0, lastY = window.scrollY, pointer = -1;
  const t0 = performance.now();

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = hero.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    const gap = Math.max(10, Math.min(18, w / 64));
    const n = Math.floor(w / gap);
    const left = (w - n * gap) / 2;
    const cy = h * 0.46;
    const maxH = h * 0.7;
    const boost = 1 + Math.min(1.1, Math.abs(scrollV) / 38);
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(3, gap * 0.34);
    ctx.strokeStyle = "#2ef2e6";
    ctx.shadowColor = "rgba(46,242,230,0.75)";
    ctx.shadowBlur = 16;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = left + gap * (i + 0.5);
      const u = i / (n - 1);
      const env = Math.pow(Math.sin(Math.PI * u), 0.75);
      let v = 0.42 + 0.3 * Math.sin(t * 1.7 + i * 0.31) + 0.2 * Math.sin(t * 2.9 - i * 0.77) + 0.14 * Math.sin(t * 0.6 + i * 1.9);
      v = Math.max(0.1, Math.min(1, v));
      let amp = env * v * boost;
      if (pointer >= 0) {
        const d = (x - pointer) / (w * 0.11);
        amp += 0.55 * Math.exp(-d * d) * env;
      }
      const half = (Math.min(amp, 1.2) * maxH) / 2;
      ctx.moveTo(x, cy - half);
      ctx.lineTo(x, cy + half);
    }
    ctx.stroke();
  };

  const loop = (now) => {
    scrollV *= 0.92;
    draw((now - t0) / 1000);
    if (running) raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!running && !reduced) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  size();
  draw(2.2);
  window.addEventListener("resize", () => { size(); draw(2.2); });
  if (reduced) return;

  onScrollFrame((y) => { scrollV += (y - lastY) * 0.6; lastY = y; });
  hero.addEventListener("pointermove", (e) => { pointer = e.clientX - hero.getBoundingClientRect().left; });
  hero.addEventListener("pointerleave", () => { pointer = -1; });
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(hero);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : visible && start()));
  start();
}
