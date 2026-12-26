import { getJson } from "./data.js";
import { withState } from "./ui.js";
import { el } from "./util.js";
import { icon } from "./icons.js";

const ICONS = {
  "contact-ringtones": "note", "audio-import": "folder", preview: "wave", collections: "layers", shuffle: "shuffle",
  contacts: "users", dialer: "phone", appearance: "palette", privacy: "shield", screening: "ban",
  assistant: "chat", sip: "wifi", shared: "share"
};

function iconNode(name) {
  const span = document.createElement("span");
  span.innerHTML = icon(name);
  return span.firstChild;
}

function featureEl(f, lead) {
  const status = el("span", { class: `status status--${f.status}` }, f.status === "experimental" ? "Experimental" : "Available");
  const icoBox = el("div", { class: "feature__icon", "aria-hidden": "true" }, iconNode(ICONS[f.id] || "note"));
  return el("article", { class: `feature${lead ? " feature--lead" : ""}`, id: f.id },
    icoBox,
    el("div", { class: "feature__head" },
      status,
      el("h3", {}, f.title),
      el("p", { class: "feature__summary" }, f.summary),
      el("p", { class: "feature__body" }, f.body),
      f.points && f.points.length ? el("ul", {}, ...f.points.map((p) => el("li", {}, p))) : null,
      f.limit ? el("p", { class: "feature__limit" }, el("strong", {}, "Good to know"), f.limit) : null));
}

export default async function () {
  const region = document.getElementById("features-region");
  await withState(region, async () => {
    const { features } = await getJson("features.json");
    render(features);
  }, "feature list");
}

function render(features) {
  const core = features.filter((f) => f.group === "core");
  const extra = features.filter((f) => f.group === "extra");
  document.getElementById("core-list").replaceChildren(...core.map((f, i) => featureEl(f, i === 0)));
  document.getElementById("extra-list").replaceChildren(...extra.map((f) => featureEl(f, false)));

  const nav = document.getElementById("feat-nav");
  const group = (title, items) => [el("h2", {}, title), el("ul", {}, ...items.map((f) => el("li", {}, el("a", { href: `#${f.id}`, "data-for": f.id }, f.title))))];
  nav.replaceChildren(...group("The app", core), ...group("Also included", extra));

  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  if ("IntersectionObserver" in window) {
    const links = new Map([...nav.querySelectorAll("a")].map((a) => [a.dataset.for, a]));
    const seen = new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
      const first = features.find((f) => seen.has(f.id));
      for (const [id, a] of links) {
        if (first && first.id === id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      }
    }, { rootMargin: "-80px 0px -60% 0px" });
    document.querySelectorAll(".feature").forEach((n) => observer.observe(n));
  }
}
