import { getJson } from "./data.js";
import { withState } from "./ui.js";
import { el } from "./util.js";
import { icon } from "./icons.js";

function iconNode(name) {
  const span = document.createElement("span");
  span.innerHTML = icon(name);
  return span.firstChild;
}

export default async function () {
  const region = document.getElementById("gallery-region");
  await withState(region, async () => {
    const { screenshots } = await getJson("screenshots.json");
    render(Array.isArray(screenshots) ? screenshots.filter((s) => s && typeof s.src === "string") : []);
  }, "screenshots");
}

let wired = false;

function render(shots) {

  if (!shots.length) {
    document.getElementById("empty").hidden = false;
    return;
  }

  const grid = document.getElementById("gallery");
  grid.hidden = false;
  const dialog = document.getElementById("lightbox");
  const stageImg = dialog.querySelector("img");
  const caption = dialog.querySelector("[data-caption]");
  const count = dialog.querySelector("[data-count]");
  const prev = dialog.querySelector("[data-prev]");
  const next = dialog.querySelector("[data-next]");
  let index = 0;
  let opener = null;

  const show = (i) => {
    index = i;
    const s = shots[i];
    stageImg.alt = s.alt || s.caption || "CallerTune screenshot";
    stageImg.src = s.src;
    caption.textContent = s.caption || "";
    count.textContent = `${i + 1} of ${shots.length}`;
    prev.disabled = i === 0;
    next.disabled = i === shots.length - 1;
  };

  grid.replaceChildren(...shots.map((s, i) => {
    const img = el("img", { src: s.src, alt: s.alt || s.caption || "CallerTune screenshot", loading: i < 4 ? "eager" : "lazy", decoding: "async", width: s.width || false, height: s.height || false });
    img.addEventListener("error", () => {
      img.replaceWith(el("span", { class: "muted", style: "padding:16px;display:block" }, "This image could not be loaded."));
    });
    const btn = el("button", { class: "shot", type: "button", "aria-label": `Open screenshot ${i + 1}: ${s.caption || s.alt || ""}` },
      el("div", { class: "shot__frame" }, img),
      s.caption ? el("div", { class: "shot__cap" }, s.caption) : null);
    btn.addEventListener("click", () => { opener = btn; show(i); dialog.showModal(); });
    return el("li", {}, btn);
  }));

  if (wired) return;
  wired = true;
  prev.addEventListener("click", () => index > 0 && show(index - 1));
  next.addEventListener("click", () => index < shots.length - 1 && show(index + 1));
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => opener && opener.focus());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && index > 0) show(index - 1);
    if (e.key === "ArrowRight" && index < shots.length - 1) show(index + 1);
  });
  prev.innerHTML = ""; next.innerHTML = "";
  prev.append(iconNode("left"));
  next.append(iconNode("right"));
  dialog.querySelector("[data-close]").append(iconNode("close"));
}
