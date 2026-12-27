import { getJson } from "./data.js";

/** site.json: names and stable links. */
export function getSite() {
  return getJson("site.json");
}

/** Elements with data-link="repo|issues|license|releases" take their address from site.json. */
export async function applySiteLinks() {
  const hooks = document.querySelectorAll("[data-link]");
  if (!hooks.length) return;
  let site;
  try {
    site = await getSite();
  } catch (err) {
    console.error("CallerTune site: site.json could not be loaded; links keep their built-in address.", err);
    return;
  }
  const map = { repo: site.repoUrl, issues: site.issuesUrl, license: site.licenseUrl, releases: site.releasesPageUrl };
  for (const a of hooks) {
    const url = map[a.dataset.link];
    if (typeof url === "string" && url.startsWith("https://github.com/")) a.setAttribute("href", url);
  }
}
