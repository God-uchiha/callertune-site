// Line icons drawn for this site (24px grid). The GitHub mark is the Octicons path (MIT).
const LINE = {
  download: "M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14",
  external: "M14 5h5v5M19 5l-8 8M18 13.5V18a1 1 0 01-1 1H6a1 1 0 01-1-1V7a1 1 0 011-1h4.5",
  copy: "M9 9h10v10H9zM5 15V5h10",
  check: "M5 12.5l4.5 4.5L19 7.5",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  right: "M5 12h14M13 6l6 6-6 6",
  left: "M19 12H5M11 6l-6 6 6 6",
  note: "M10 5v10.6a3 3 0 101.8 2.7V8.5H16V5z",
  folder: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z",
  wave: "M4 12h0M8 8v8M12 4v16M16 8.5v7M20 12h0",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  shuffle: "M16 4h4v4M20 4L4 20M20 16v4h-4M15 15l5 5M4 4l5 5",
  users: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 19a6 6 0 0112 0M17 8a2.5 2.5 0 110 5M21 19a5 5 0 00-4-4.9",
  phone: "M6 3h3l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v3a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z",
  palette: "M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.5-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01",
  shield: "M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM9 12l2.2 2.2L15.5 10",
  ban: "M12 3a9 9 0 100 18 9 9 0 000-18zM5.6 5.6l12.8 12.8",
  chat: "M4 5h16v11H9l-5 4z",
  wifi: "M3 10a14 14 0 0118 0M6 13.5a9 9 0 0112 0M9.5 17a4 4 0 015 0M12 20h.01",
  share: "M12 15V4m0 0L8 8m4-4l4 4M5 14v5h14v-5"
};
const GITHUB = "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z";

/** Returns an SVG string. Paths are constants in this file, never user data. */
export function icon(name, extraClass = "") {
  const cls = `icon icon--${name} ${extraClass}`.trim();
  if (name === "github") {
    return `<svg class="${cls} icon--fill" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${GITHUB}"/></svg>`;
  }
  const d = LINE[name];
  if (!d) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

/** The brand mark: the quaver from the Android app's logo. */
export function brandMark() {
  return `<svg class="brand__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#1b2025"/><circle cx="12" cy="12" r="11.5" fill="none" stroke="#3b434b"/><path fill="#62d5d6" d="M11 5v9.1a3 3 0 101.8 2.7V9h4V5z"/></svg>`;
}
