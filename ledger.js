// The hero illustration: example contacts, each with their own waveform.
// It is a drawing of the idea, not a screenshot. Waveforms come from a seeded generator,
// so each name always gets the same shape.

const ROWS = [
  { name: "Mother", seed: 11 },
  { name: "Father", seed: 29 },
  { name: "Sister", seed: 47 },
  { name: "Best friend", seed: 83 }
];

function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function barsPath(seed, bars, w, h) {
  const next = random(seed);
  let d = "";
  for (let i = 0; i < bars; i++) {
    const envelope = Math.pow(Math.sin((Math.PI * (i + 0.5)) / bars), 0.55);
    const amp = Math.max(0.1, envelope * (0.2 + 0.8 * next()));
    const x = 2 + (i * (w - 4)) / (bars - 1);
    const half = (amp * h) / 2;
    d += `M${x.toFixed(1)} ${(h / 2 - half).toFixed(1)}V${(h / 2 + half).toFixed(1)}`;
  }
  return d;
}

const NS = "http://www.w3.org/2000/svg";

function waveSvg(seed, index) {
  const W = 260, H = 38, id = `lc${index}`;
  const path = barsPath(seed, 46, W, H);
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    `<defs><clipPath id="${id}a"><rect class="reveal" x="0" y="-4" height="${H + 8}" style="--i:${index}"/></clipPath>` +
    `<clipPath id="${id}b"><rect class="sweep" x="0" y="-4" height="${H + 8}"/></clipPath></defs>` +
    `<g clip-path="url(#${id}a)"><path class="w-base" d="${path}" fill="none" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>` +
    `<g clip-path="url(#${id}b)"><path class="w-hot" d="${path}" fill="none" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>`;
  return svg;
}

function flatSvg() {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 260 38");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<path class="w-flat" d="M2 19H258" fill="none" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  return svg;
}

export function buildLedger(list) {
  if (!list) return;
  const items = ROWS.map((row, i) => {
    const li = document.createElement("li");
    li.className = "ledger__row";
    const name = document.createElement("span");
    name.className = "ledger__name";
    name.textContent = row.name;
    li.append(name, waveSvg(row.seed, i));
    return li;
  });
  const rest = document.createElement("li");
  rest.className = "ledger__row ledger__row--default";
  const restName = document.createElement("span");
  restName.className = "ledger__name";
  restName.textContent = "Everyone else";
  rest.append(restName, flatSvg());
  list.replaceChildren(...items, rest);
}
