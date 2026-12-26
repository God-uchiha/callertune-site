// Loads the site's JSON data files with a timeout and clear error messages.

export class DataError extends Error {
  constructor(kind, detail) {
    super(detail || kind);
    this.kind = kind; // "network" | "timeout" | "http" | "json"
  }
}

const inflight = new Map();

export function getJson(path, { timeout = 10000 } = {}) {
  if (inflight.has(path)) return inflight.get(path);
  const task = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    let response;
    try {
      response = await fetch(path, { signal: controller.signal, cache: "no-cache" });
    } catch (err) {
      throw new DataError(err.name === "AbortError" ? "timeout" : "network", String(err.message || err));
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) throw new DataError("http", `${path} answered ${response.status}`);
    try {
      return await response.json();
    } catch (err) {
      throw new DataError("json", `${path} is not valid JSON: ${err.message}`);
    }
  })();
  inflight.set(path, task);
  task.catch(() => inflight.delete(path)); // a failed load can be retried
  return task;
}

/** Plain-language reason for a failed load. */
export function explain(err) {
  if (!(err instanceof DataError)) return "Something unexpected went wrong.";
  switch (err.kind) {
    case "timeout": return "The request took too long. Check your connection and try again.";
    case "network": return "The request could not be sent. Check your connection and try again.";
    case "http": return "The data file could not be found on the server.";
    case "json": return "The data file is damaged and cannot be read.";
    default: return "The data could not be loaded.";
  }
}
