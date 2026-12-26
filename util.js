// Small helpers shared by every page.

/** Builds an element. Text children are inserted as text, never as HTML. */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** "2026-12-25" becomes "25 Dec 2026", the same style the app uses. */
export function formatDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)));
}

/** Every link that leaves this site gets rel="noopener noreferrer" and opens in a new tab. */
export function externalize(root = document) {
  for (const a of root.querySelectorAll("a[href]")) {
    let url;
    try { url = new URL(a.getAttribute("href"), location.href); } catch { continue; }
    if (!/^https?:$/.test(url.protocol) || url.host === location.host) continue;
    a.setAttribute("rel", "noopener noreferrer");
    if (a.hasAttribute("data-same-tab")) continue;
    a.setAttribute("target", "_blank");
    if (!a.querySelector(".sr-only[data-ext]")) {
      const hint = el("span", { class: "sr-only", "data-ext": "" }, " (opens in a new tab)");
      a.append(hint);
    }
  }
}

/** Copies text. Falls back to a temporary textarea where the Clipboard API is blocked. */
export async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = el("textarea", { readonly: true, "aria-hidden": "true", style: "position:fixed;opacity:0;top:0" });
  area.value = text;
  document.body.append(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("Copy is not available in this browser.");
}
