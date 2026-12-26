import { el } from "./util.js";
import { explain } from "./data.js";
import { getSite } from "./site.js";

/**
 * Runs `task` inside a region that has a [data-state] element.
 * Shows a loading line, then hides it, or shows an error with a working Retry button.
 */
export async function withState(root, task, what) {
  const state = root.querySelector("[data-state]");
  root.setAttribute("aria-busy", "true");
  if (state) {
    state.hidden = false;
    state.className = "state";
    state.replaceChildren(el("span", { role: "status" }, `Loading ${what}…`), el("div", { class: "loading-line" }));
  }
  try {
    const result = await task();
    if (state) state.hidden = true;
    return result;
  } catch (err) {
    console.error(`CallerTune site: could not load ${what}.`, err);
    if (state) await renderError(state, what, () => withState(root, task, what));
    return undefined;
  } finally {
    root.removeAttribute("aria-busy");
  }
}

async function renderError(state, what, retry) {
  let fallback = null;
  try { fallback = (await getSite()).releasesPageUrl; } catch { /* the site file may be the thing that failed */ }
  state.className = "state state--error";
  state.hidden = false;
  const lastError = state.dataset.lastError || "";
  state.replaceChildren(
    el("strong", { role: "alert" }, `The ${what} could not be loaded.`),
    el("span", {}, lastError || "Check your connection and try again."),
    el("div", { class: "btn-row" },
      el("button", { class: "btn btn--ghost btn--sm", type: "button", onclick: retry }, "Try again"),
      fallback ? el("a", { class: "btn btn--ghost btn--sm", href: fallback }, "Open the releases on GitHub") : null)
  );
}

export { explain };
