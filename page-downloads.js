import { loadReleases, bindLatest, renderNotes, copyButton } from "./releases.js";
import { withState } from "./ui.js";
import { el, formatDate } from "./util.js";
import { icon } from "./icons.js";

export default async function () {
  const region = document.getElementById("download-center");
  await withState(region, async () => {
    const { latest, older } = await loadReleases();
    if (!latest) throw new Error("No valid release in releases.json");
    render(latest, older);
  }, "download information");
}

function render(latest, older) {
  bindLatest(latest);
  document.getElementById("latest-notes").replaceChildren(renderNotes(latest));

  const hashSlot = document.getElementById("hash-slot");
  hashSlot.replaceChildren();
  if (latest.sha256) hashSlot.append(copyButton(() => latest.sha256, "Copy"));
  else document.getElementById("verify").hidden = true;

  const cmd = document.getElementById("verify-command");
  if (cmd) cmd.textContent = `sha256sum ${latest.fileName || "CallerTune.apk"}`;

  const list = document.getElementById("prior-list");
  if (!older.length) {
    list.replaceChildren(el("li", {}, el("p", { class: "muted" },
      "No earlier releases are listed. When a newer version is published, this one moves here.")));
    return;
  }
  list.replaceChildren(...older.map((r) => el("li", {},
    el("span", { class: "prior__v" }, `v${r.version}`),
    el("time", { datetime: r.date || false, class: "muted" }, formatDate(r.date)),
    el("span", { class: "muted" }, [r.title, r.size].filter(Boolean).join(", ")),
    el("a", { class: "link-arrow", href: r.apkUrl }, `Download v${r.version}`, iconNode("download")))));
}

function iconNode(name) {
  const span = document.createElement("span");
  span.innerHTML = icon(name);
  return span.firstChild;
}
