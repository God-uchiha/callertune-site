import { loadReleases, renderNotes } from "./releases.js";
import { withState } from "./ui.js";
import { el, formatDate } from "./util.js";
import { icon } from "./icons.js";

function iconNode(name) {
  const span = document.createElement("span");
  span.innerHTML = icon(name);
  return span.firstChild;
}

function entry(r, isLatest) {
  const dateText = formatDate(r.date);
  const aside = el("div", { class: "release-entry__aside" },
    isLatest ? el("span", { class: "badge" }, "Latest") : null,
    el("div", { class: "release-entry__v" }, el("span", {}, "v"), r.version),
    dateText ? el("div", { class: "release-entry__date" }, el("time", { datetime: r.date }, dateText)) : null);

  const notes = el("div", { class: "notes" });
  notes.append(renderNotes(r));

  const meta = [r.size, r.minAndroid].filter(Boolean).join(". ");
  const body = el("div", {},
    el("h2", {}, r.title || `Version ${r.version}`),
    r.summary ? el("p", { class: "release-entry__summary" }, r.summary) : null,
    notes,
    el("div", { class: "btn-row" },
      el("a", { class: `btn ${isLatest ? "btn--primary" : "btn--ghost"}`, href: r.apkUrl }, iconNode("download"), `Download v${r.version}`),
      r.pageUrl ? el("a", { class: "btn btn--ghost", href: r.pageUrl }, "View on GitHub") : null),
    meta ? el("p", { class: "faint", style: "margin-top:14px;font-size:.9rem" }, meta) : null);

  return el("li", { class: "release-entry", id: `v${r.version}` }, aside, body);
}

export default async function () {
  const region = document.getElementById("history-region");
  await withState(region, async () => {
    const { all } = await loadReleases();
    if (!all.length) throw new Error("No valid release in releases.json");
    document.getElementById("history").replaceChildren(...all.map((r, i) => entry(r, i === 0)));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, "release history");
}
