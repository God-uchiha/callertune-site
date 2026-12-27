import { getJson } from "./data.js";
import { el, formatDate, copyText } from "./util.js";
import { icon } from "./icons.js";

function problemWith(r) {
  if (!r || typeof r !== "object") return "it is not an object";
  if (typeof r.version !== "string" || !r.version) return "version is missing";
  if (!Number.isFinite(r.versionCode)) return "versionCode must be a number";
  if (typeof r.apkUrl !== "string" || !r.apkUrl.startsWith("https://github.com/")) return "apkUrl must start with https://github.com/";
  if (r.date && !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return "date must look like 2026-12-25";
  if (r.sha256 && !/^[0-9a-f]{64}$/i.test(r.sha256)) return "sha256 must be 64 hex characters";
  return null;
}

/** Valid releases, newest first (highest versionCode). Bad entries are skipped and named in the console. */
export async function loadReleases() {
  const data = await getJson("releases.json");
  const list = Array.isArray(data.releases) ? data.releases : [];
  const valid = [];
  for (const r of list) {
    const problem = problemWith(r);
    if (problem) console.warn(`releases.json: skipped ${r && r.version ? "version " + r.version : "an entry"} because ${problem}.`);
    else valid.push(r);
  }
  valid.sort((a, b) => b.versionCode - a.versionCode);
  return { all: valid, latest: valid[0] || null, older: valid.slice(1) };
}

/** Fills every [data-latest="..."] text hook and every a[data-apk] link on the page. */
export function bindLatest(r) {
  const values = {
    version: r.version, date: formatDate(r.date), size: r.size, min: r.minAndroid, sha: r.sha256,
    signing: r.signing, title: r.title, summary: r.summary, file: r.fileName
  };
  for (const [key, value] of Object.entries(values)) {
    for (const node of document.querySelectorAll(`[data-latest="${key}"]`)) {
      if (value) {
        node.textContent = value;
        if (key === "date" && node.tagName === "TIME") node.setAttribute("datetime", r.date);
      } else {
        const row = node.closest("[data-hide-if-empty]");
        if (row) row.hidden = true;
      }
    }
  }
  for (const a of document.querySelectorAll("a[data-apk]")) a.setAttribute("href", r.apkUrl);
  for (const a of document.querySelectorAll("a[data-release-page]")) if (typeof r.pageUrl === "string" && r.pageUrl.startsWith("https://github.com/")) a.setAttribute("href", r.pageUrl);
  for (const n of document.querySelectorAll("[data-apk-label]")) n.textContent = `Download APK v${r.version}`;
}

const GROUPS = [["new", "New"], ["improved", "Improved"], ["fixed", "Fixed"]];

/** Release notes as headings with lists. Returns a fragment. */
export function renderNotes(r) {
  const frag = document.createDocumentFragment();
  for (const [key, label] of GROUPS) {
    const items = Array.isArray(r[key]) ? r[key] : [];
    if (!items.length) continue;
    frag.append(el("h3", {}, label), el("ul", {}, ...items.map((t) => el("li", {}, t))));
  }
  if (!frag.childNodes.length) frag.append(el("p", { class: "muted" }, "No notes were written for this release."));
  return frag;
}

/** Copy button that confirms by changing its own label. */
export function copyButton(getText, label = "Copy") {
  const btn = el("button", { class: "copy", type: "button" });
  const set = (text, done) => {
    btn.innerHTML = icon(done ? "check" : "copy");
    btn.append(el("span", {}, text));
    btn.dataset.done = String(done);
  };
  set(label, false);
  btn.addEventListener("click", async () => {
    try {
      await copyText(getText());
      set("Copied", true);
    } catch (err) {
      console.error("Copy failed", err);
      set("Press and hold the text to copy", false);
    }
    setTimeout(() => set(label, false), 2200);
  });
  return btn;
}
