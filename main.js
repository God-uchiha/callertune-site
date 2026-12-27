import { renderHeader, renderFooter } from "./components.js";
import { externalize } from "./util.js";
import { applySiteLinks } from "./site.js";
import { initChrome, initLines } from "./motion.js";

const page = document.body.dataset.page || "";

const PAGES = {
  home: () => import("./page-home.js"),
  features: () => import("./page-features.js"),
  downloads: () => import("./page-downloads.js"),
  releases: () => import("./page-releases.js"),
  screenshots: () => import("./page-screenshots.js"),
  support: () => import("./page-support.js"),
  admin: () => import("./page-admin.js")
};

renderHeader(page);
renderFooter();
initChrome();
initLines();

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
