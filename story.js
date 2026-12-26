import { reduced, onScrollFrame, clamp } from "./motion.js";

const ROWS = [
  { name: "Mother", seed: 11 },
  { name: "Father", seed: 29 },
  { name: "Sister", seed: 47 },
  { name: "Best friend", seed: 83 }
];
const NS = "http://www.w3.org/2000/svg";

function random(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
function barsPath(seed, bars, w, h) {
  const next = random(seed);
  let d = "";
  for (let i = 0; i < bars; i++) {
    const env = Math.pow(Math.sin((Math.PI * (i + 0.5)) / bars), 0.55);
    const amp = Math.max(0.1, env * (0.2 + 0.8 * next()));
    const x = 2 + (i * (w - 4)) / (bars - 1);
    const half = (amp * h) / 2;
    d += `M${x.toFixed(1)} ${(h / 2 - half).toFixed(1)}V${(h / 2 + half).toFixed(1)}`;
  }
  return d;
}
function svgFor(seed, id) {
  const W = 260, H = 38;
  const p = barsPath(seed, 46, W, H);
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    `<defs><clipPath id="${id}d"><rect class="draw" x="0" y="-4" height="${H + 8}"/></clipPath><clipPath id="${id}l"><rect class="lit" x="0" y="-4" height="${H + 8}"/></clipPath></defs>` +
    `<g clip-path="url(#${id}d)"><path class="w-base" d="${p}" fill="none" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>` +
    `<g clip-path="url(#${id}l)"><path class="w-hot" d="${p}" fill="none" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>`;
  return svg;
}

function buildLedger(list) {
  const rows = ROWS.map((row, i) => {
    const li = document.createElement("li");
    li.className = "sledger__row";
    const name = document.createElement("span");
    name.className = "sledger__name";
    name.textContent = row.name;
    li.append(name, svgFor(row.seed, `s${i}`));
    if (i === 0) {
      const badge = document.createElement("span");
      badge.className = "sledger__badge";
      badge.textContent = "Mother is calling";
      li.append(badge);
    }
    return li;
  });
  const rest = document.createElement("li");
  rest.className = "sledger__row";
  const rn = document.createElement("span");
  rn.className = "sledger__name";
  rn.style.color = "var(--ink-3)";
  rn.textContent = "Everyone else";
  const flat = document.createElementNS(NS, "svg");
  flat.setAttribute("class", "flat");
  flat.setAttribute("viewBox", "0 0 260 38");
  flat.setAttribute("preserveAspectRatio", "none");
  flat.setAttribute("aria-hidden", "true");
  flat.innerHTML = `<path class="w-flat" d="M2 19H258" fill="none" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  rest.append(rn, flat);
  list.replaceChildren(...rows, rest);
}

/** The pinned three-step story. Scrolling moves it through the steps. */
export function initStory(root) {
  if (!root) return;
  buildLedger(root.querySelector(".sledger"));
  if (reduced) {
    root.classList.add("story--static");
    return;
  }
  const draws = [...root.querySelectorAll("rect.draw")];
  let step = 0;
  onScrollFrame(() => {
    const r = root.getBoundingClientRect();
    const travel = r.height - window.innerHeight;
    const p = travel > 0 ? clamp(-r.top / travel) : 0;
    const next = p < 0.3 ? 1 : p < 0.64 ? 2 : 3;
    if (next !== step) {
      step = next;
      root.dataset.step = String(step);
    }
    const draw = clamp((p - 0.18) / 0.3);
    for (const rect of draws) rect.style.width = `${(step >= 3 ? 1 : draw) * 100}%`;
  });
}
