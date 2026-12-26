import { loadReleases, bindLatest, renderNotes } from "./releases.js";
import { buildLedger } from "./ledger.js";
import { getJson } from "./data.js";
import { withState } from "./ui.js";
import { el } from "./util.js";

async function releaseSection() {
  const region = document.getElementById("latest-release");
  await withState(region, async () => {
    const { latest } = await loadReleases();
    if (!latest) throw new Error("No valid release in releases.json");
    bindLatest(latest);
    document.getElementById("latest-notes").replaceChildren(renderNotes(latest));
    if (!document.querySelector('script[type="application/ld+json"]')) addStructuredData(latest);
  }, "release information");
}

function addStructuredData(r) {
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "CallerTune",
    applicationCategory: "CommunicationApplication",
    operatingSystem: "Android 7.0 and newer",
    softwareVersion: r.version,
    downloadUrl: r.apkUrl,
    license: "https://www.gnu.org/licenses/agpl-3.0.html",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
  };
  const tag = el("script", { type: "application/ld+json" });
  tag.textContent = JSON.stringify(data);
  document.head.append(tag);
}

async function featureIndex() {
  const list = document.getElementById("feature-index");
  const done = await withState(list.parentElement, async () => {
    const { features } = await getJson("features.json");
    const core = features.filter((f) => f.group === "core");
    list.replaceChildren(...core.map((f) =>
      el("li", {}, el("a", { href: `features.html#${f.id}` },
        el("span", { class: "index__title" }, f.title),
        el("span", { class: "index__summary" }, f.summary),
        el("span", { class: `status status--${f.status}` }, f.status === "experimental" ? "Experimental" : "Available")))));
    return true;
  }, "feature list");
  return done;
}

async function heroScreenshot() {
  try {
    const { screenshots } = await getJson("screenshots.json");
    const hero = (screenshots || []).find((s) => s.hero);
    if (!hero) return;
    const slot = document.getElementById("hero-visual");
    slot.replaceChildren(el("figure", { class: "phone" },
      el("div", { class: "phone__screen" }, el("img", { src: hero.src, alt: hero.alt || "CallerTune screenshot", width: hero.width || false, height: hero.height || false, fetchpriority: "high" })),
      hero.caption ? el("figcaption", {}, hero.caption) : null));
  } catch (err) {
    console.error("CallerTune site: hero screenshot skipped.", err);
  }
}

export default async function () {
  buildLedger(document.getElementById("ledger-rows"));
  await Promise.all([releaseSection(), featureIndex(), heroScreenshot()]);
}
