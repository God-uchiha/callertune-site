import { getJson, explain } from "./data.js";
import { getSite } from "./site.js";
import { el } from "./util.js";
import { hashFile } from "./sha256.js";

const $ = (id) => document.getElementById(id);
const lines = (id) => $(id).value.split("\n").map((s) => s.trim()).filter(Boolean);
let releases = [];
let rawData = {};
let shaFromFile = "";
let baseUrl = "https://github.com/God-uchiha/callertune-updates/releases";

function sizeText(bytes) {
  return "About " + Math.max(1, Math.round(bytes / 1048576)) + " MB";
}

function build() {
  const problems = [];
  const version = $("f-version").value.trim();
  const code = Number($("f-code").value);
  const date = $("f-date").value.trim();
  const title = $("f-title").value.trim();
  const fileName = $("f-file").value.trim();
  const sha = ($("f-sha").value.trim() || shaFromFile).toLowerCase();
  const maxCode = Math.max(0, ...releases.map((r) => r.versionCode || 0));
  if (!/^\d+(\.\d+){1,2}$/.test(version)) problems.push("Version must look like 1.2 or 1.2.1.");
  else if (releases.some((r) => r.version === version)) problems.push(`Version ${version} is already in the list.`);
  if (!Number.isInteger(code) || code <= maxCode) problems.push(`Version code must be a whole number higher than ${maxCode}.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) problems.push("Date must look like 2026-12-25.");
  if (!title) problems.push("Add a short title.");
  if (!/^[\w.\-]+\.apk$/i.test(fileName)) problems.push("APK file name must end in .apk and use only letters, numbers, dots, dashes and underscores.");
  if (!/^[0-9a-f]{64}$/.test(sha)) problems.push("SHA-256 must be 64 characters (0-9, a-f). Choose the APK file or paste it.");
  const out = $("out");
  const actions = [$("btn-download"), $("btn-copy"), $("btn-notes")];
  if (problems.length) {
    $("problems").replaceChildren(...problems.map((p) => el("li", {}, p)));
    $("problems").hidden = false;
    out.value = "";
    actions.forEach((b) => (b.disabled = true));
    return null;
  }
  $("problems").hidden = true;
  const entry = {
    version, versionCode: code, date, title,
    summary: $("f-summary").value.trim() || undefined,
    apkUrl: `${baseUrl}/download/v${version}/${fileName}`,
    pageUrl: `${baseUrl}/tag/v${version}`,
    fileName,
    size: $("f-size").value.trim() || undefined,
    sha256: sha,
    minAndroid: $("f-android").value.trim() || undefined,
    signing: $("f-signing").value.trim() || undefined,
    new: lines("f-new"), improved: lines("f-improved"), fixed: lines("f-fixed")
  };
  for (const k of ["new", "improved", "fixed"]) if (!entry[k].length) delete entry[k];
  const next = { ...rawData, releases: [entry, ...releases] };
  out.value = JSON.stringify(next, null, 2) + "\n";
  actions.forEach((b) => (b.disabled = false));
  return entry;
}

function notesText(e) {
  const part = (label, list) => (list && list.length ? `\n${label}\n${list.map((x) => "- " + x).join("\n")}\n` : "");
  return `CallerTune v${e.version}: ${e.title}\n${e.summary ? "\n" + e.summary + "\n" : ""}${part("New", e.new)}${part("Improved", e.improved)}${part("Fixed", e.fixed)}\nSHA-256 checksum of ${e.fileName}\n${e.sha256}\n`;
}

function flash(btn, text) {
  const old = btn.dataset.label || btn.textContent;
  btn.dataset.label = old;
  btn.textContent = text;
  setTimeout(() => (btn.textContent = old), 1800);
}

async function copy(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    flash(btn, "Copied");
  } catch {
    flash(btn, "Copy failed: select the text and copy by hand");
  }
}

async function loadStats() {
  const body = $("stats-body");
  const m = baseUrl.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/releases$/);
  if (!m) { body.textContent = "Could not work out the GitHub repository from site.json."; return; }
  body.textContent = "Loading.";
  try {
    const res = await fetch(`https://api.github.com/repos/${m[1]}/releases?per_page=30`, { headers: { Accept: "application/vnd.github+json" } });
    if (res.status === 403 || res.status === 429) throw new Error("GitHub is limiting requests from this network. Try again in an hour.");
    if (!res.ok) throw new Error(`GitHub answered ${res.status}. Is the repository public?`);
    const list = await res.json();
    let total = 0;
    const rows = [];
    for (const rel of list) {
      for (const a of rel.assets || []) {
        if (!/\.apk$/i.test(a.name)) continue;
        total += a.download_count;
        rows.push(el("tr", {}, el("td", {}, rel.tag_name), el("td", {}, a.name), el("td", { class: "num" }, a.download_count.toLocaleString("en-GB"))));
      }
    }
    if (!rows.length) { body.textContent = "No APK files are attached to any release yet."; return; }
    body.replaceChildren(
      el("p", { class: "stats-total" }, `${total.toLocaleString("en-GB")} total`),
      el("table", { class: "stats-table" }, el("thead", {}, el("tr", {}, el("th", {}, "Release"), el("th", {}, "File"), el("th", { class: "num" }, "Downloads"))), el("tbody", {}, rows))
    );
  } catch (err) {
    console.error("CallerTune admin: download counts failed.", err);
    body.textContent = "Could not load the counts. " + (err.message || "");
  }
}

export default async function () {
  $("btn-stats").addEventListener("click", loadStats);
  const state = $("admin-state");
  try {
    const [data, site] = await Promise.all([getJson("releases.json"), getSite()]);
    rawData = data;
    releases = Array.isArray(data.releases) ? data.releases : [];
    if (typeof site.latestReleaseFallbackUrl === "string") baseUrl = site.latestReleaseFallbackUrl.replace(/\/latest$/, "");
  } catch (err) {
    state.hidden = false;
    state.textContent = "Could not load the current releases.json. " + explain(err);
    return;
  }
  loadStats();
  const maxCode = Math.max(0, ...releases.map((r) => r.versionCode || 0));
  $("current").textContent = releases.length
    ? `Live now: ${releases.length} release${releases.length === 1 ? "" : "s"}, newest version code ${maxCode}.`
    : "No releases are listed yet.";
  $("f-code").value = String(maxCode + 1);
  $("f-date").value = new Date().toISOString().slice(0, 10);
  $("admin-form").hidden = false;

  $("f-version").addEventListener("input", () => {
    const v = $("f-version").value.trim();
    if (!$("f-file").dataset.touched && v) $("f-file").value = `CallerTune-${v}.apk`;
  });
  $("f-file").addEventListener("input", () => ($("f-file").dataset.touched = "1"));

  $("f-apk").addEventListener("change", async () => {
    const file = $("f-apk").files[0];
    const status = $("hash-status");
    if (!file) return;
    shaFromFile = "";
    $("f-sha").value = "";
    if (!/\.apk$/i.test(file.name)) {
      status.textContent = "That does not look like an .apk file. You can still continue if you are sure.";
    }
    $("f-file").value = file.name.replace(/\s+/g, ".");
    $("f-file").dataset.touched = "1";
    $("f-size").value = sizeText(file.size);
    status.textContent = "Working out the checksum: 0%";
    try {
      shaFromFile = await hashFile(file, (p) => (status.textContent = `Working out the checksum: ${Math.round(p * 100)}%`));
      $("f-sha").value = shaFromFile;
      status.textContent = `Done. SHA-256 worked out from the file on this device (${file.size.toLocaleString("en-GB")} bytes). Nothing was uploaded.`;
    } catch (err) {
      console.error("CallerTune admin: hashing failed.", err);
      status.textContent = "Could not read that file here. Paste the SHA-256 below instead (run sha256sum on the APK).";
    }
    build();
  });

  $("admin-form").addEventListener("submit", (e) => e.preventDefault());
  $("admin-form").addEventListener("input", build);
  $("btn-download").addEventListener("click", () => {
    if (!build()) return;
    const url = URL.createObjectURL(new Blob([$("out").value], { type: "application/json" }));
    const a = el("a", { href: url, download: "releases.json" });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    flash($("btn-download"), "Downloaded");
  });
  $("btn-copy").addEventListener("click", () => build() && copy($("out").value, $("btn-copy")));
  $("btn-notes").addEventListener("click", () => {
    const e = build();
    if (e) copy(notesText(e), $("btn-notes"));
  });
  build();
}
