import { loadReleases, bindLatest, renderNotes } from "./releases.js";
import { getJson } from "./data.js";
import { withState } from "./ui.js";
import { el } from "./util.js";
import { initHeroCanvas } from "./hero-canvas.js";
import { initStory } from "./story.js";
import { initMarquee, initStatement, initCounters, initSpotlight } from "./motion.js";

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

async function featureRows() {
  const list = document.getElementById("feature-index");
  await withState(list.parentElement, async () => {
    const { features } = await getJson("features.json");
    const core = features.filter((f) => f.group === "core");
    list.replaceChildren(...core.map((f) =>
      el("li", { class: "poster-row" }, el("a", { href: `features.html#${f.id}` },
        el("span", { class: "poster-row__title" }, f.title),
        el("span", { class: "poster-row__sum" }, f.summary),
        el("span", { class: `status status--${f.status}` }, f.status === "experimental" ? "Experimental" : "Available")))));
    const counter = document.getElementById("count-features");
    if (counter) { counter.dataset.count = String(core.length); counter.textContent = "0"; }
    initSpotlight(list);
    initCounters(document.getElementById("numbers"));
  }, "feature list");
}

async function heroScreenshot() {
  try {
    const { screenshots } = await getJson("screenshots.json");
    const hero = (screenshots || []).find((s) => s.hero);
    if (!hero) return;
    document.getElementById("hero-visual").replaceChildren(el("figure", { class: "phone" },
      el("div", { class: "phone__screen" }, el("img", { src: hero.src, alt: hero.alt || "CallerTune screenshot", width: hero.width || false, height: hero.height || false, fetchpriority: "high" })),
      hero.caption ? el("figcaption", {}, hero.caption) : null));
  } catch (err) {
    console.error("CallerTune site: hero screenshot skipped.", err);
  }
}

export default async function () {
  initHeroCanvas(document.querySelector(".hero__canvas"));
  initMarquee(document.getElementById("marquee"));
  initStatement(document.getElementById("statement"));
  initStory(document.getElementById("how"));
  await Promise.all([releaseSection(), featureRows(), heroScreenshot()]);
}
