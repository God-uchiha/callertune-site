import { renderHeader, renderFooter } from "./components.js";
import { externalize } from "./util.js";
import { applySiteLinks } from "./site.js";

const page = document.body.dataset.page || "";

const PAGES = {
  home: () => import("./pages/home.js"),
  features: () => import("./pages/features.js"),
  downloads: () => import("./pages/downloads.js"),
  releases: () => import("./pages/releases.js"),
  screenshots: () => import("./pages/screenshots.js"),
  support: () => import("./pages/support.js")
};

renderHeader(page);
renderFooter();

(async () => {
  try {
    await applySiteLinks();
    if (PAGES[page]) {
      const mod = await PAGES[page]();
      await mod.default();
    }
  } catch (err) {
    console.error(`CallerTune site: the ${page || "this"} page failed to start.`, err);
  } finally {
    externalize(document);
  }
})();
