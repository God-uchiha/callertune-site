import { icon, brandMark } from "./icons.js";
import { el } from "./util.js";

const NAV = [
  { id: "features", label: "Features", href: "features.html" },
  { id: "screenshots", label: "Screenshots", href: "screenshots.html" },
  { id: "downloads", label: "Downloads", href: "downloads.html" },
  { id: "releases", label: "Releases", href: "releases.html" },
  { id: "open-source", label: "Open source", href: "open-source.html" },
  { id: "support", label: "Support", href: "support.html" }
];
const SHEET_EXTRA = [{ id: "about", label: "About", href: "about.html" }];

const FALLBACK_APK = "https://github.com/God-uchiha/callertune-updates/releases/latest";

function brand() {
  const a = el("a", { class: "brand", href: "index.html", "aria-label": "CallerTune, home" });
  a.innerHTML = brandMark();
  a.append(el("span", {}, "CallerTune"));
  return a;
}

function navLinks(page, className) {
  return NAV.map((n) => el("a", { href: n.href, class: className, "aria-current": n.id === page ? "page" : false }, n.label));
}

export function renderHeader(page) {
  const header = document.getElementById("site-header");
  if (!header) return;

  const toggle = el("button", { class: "nav-toggle", type: "button", "aria-expanded": "false", "aria-controls": "sheet", "aria-label": "Menu" });
  toggle.innerHTML = icon("menu", "icon--menu") + icon("close", "icon--close");

  const sheet = el("div", { class: "sheet", id: "sheet", hidden: true, role: "dialog", "aria-label": "Site menu" },
    el("nav", { "aria-label": "Mobile" },
      ...[...NAV, ...SHEET_EXTRA].map((n) => el("a", { href: n.href, class: "sheet__link", "aria-current": n.id === page ? "page" : false }, n.label))),
    el("a", { class: "btn btn--primary btn--block", href: FALLBACK_APK, "data-apk": "" }, "Download APK"));

  const cta = el("a", { class: "btn btn--primary btn--sm header-cta", href: FALLBACK_APK, "data-apk": "" }, "Download APK");

  const inner = el("div", { class: "wrap header-inner" },
    brand(),
    el("nav", { class: "nav", "aria-label": "Main" }, ...navLinks(page, "")),
    cta, toggle);
  header.replaceChildren(inner);
  document.body.append(sheet);

  const close = () => {
    sheet.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menu");
    document.body.classList.remove("no-scroll");
  };
  const open = () => {
    sheet.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("no-scroll");
  };
  toggle.addEventListener("click", () => (sheet.hidden ? open() : close()));
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !sheet.hidden) { close(); toggle.focus(); }
  });
  window.matchMedia("(min-width: 960px)").addEventListener("change", (m) => { if (m.matches) close(); });
}

export function renderFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  const list = (items) => el("ul", {}, ...items.map(([label, href, extra]) => el("li", {}, el("a", { href, ...extra }, label))));
  const year = new Date().getFullYear();

  const brandBlock = el("div", { class: "footer-brand" }, brand(),
    el("p", {}, "Free Android app that gives each contact their own ringtone. Open source, no account, no ads."));

  footer.replaceChildren(el("div", { class: "wrap" },
    el("div", { class: "footer-grid" },
      brandBlock,
      el("div", { class: "footer-col" }, el("h2", {}, "App"),
        list([["Features", "features.html"], ["Screenshots", "screenshots.html"], ["Downloads", "downloads.html"], ["Releases", "releases.html"]])),
      el("div", { class: "footer-col" }, el("h2", {}, "Project"),
        list([["About", "about.html"], ["Open source", "open-source.html"], ["Support and FAQ", "support.html"],
          ["Source code", "https://github.com/God-uchiha/callertune", { "data-link": "repo" }]])),
      el("div", { class: "footer-col" }, el("h2", {}, "Licence"),
        list([["GNU AGPL-3.0", "open-source.html#license"],
          ["Read the LICENSE file", "https://github.com/God-uchiha/callertune/blob/main/LICENSE", { "data-link": "license" }],
          ["Report a bug", "https://github.com/God-uchiha/callertune/issues", { "data-link": "issues" }]]))),
    el("div", { class: "footer-base" },
      el("span", {}, `CallerTune is free software under the GNU AGPL-3.0.`),
      el("span", {}, `Not on Google Play. Android is a trademark of Google LLC.`),
      el("span", {}, `This website counts visits with GoatCounter. It uses no cookies and stores no personal details. The app has no analytics.`)),
    el("div", { class: "footer-mark", "aria-hidden": "true" }, "CallerTune")));
}
