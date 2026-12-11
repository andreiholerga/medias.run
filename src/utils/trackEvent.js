const COOLDOWN_MS = 30 * 1000;
const recentActions = new Map();

function normalizePath(raw) {
  let p = String(raw || "/").split("?")[0].split("#")[0].trim();
  if (!p.startsWith("/")) p = "/" + p;
  if (p.length > 1) p = p.replace(/\/+$/, "");
  p = p.toLowerCase();
  if (p === "/mst") return "/summertrails";
  return p;
}

export function trackAction(event, explicitPath) {
  if (typeof window === "undefined" || !event) return;
  const path = normalizePath(explicitPath || window.location.pathname);
  if (path.startsWith("/admin") || path.startsWith("/statistici")) return;

  const key = `${event}:${path}`;
  const now = Date.now();
  const prev = recentActions.get(key) || 0;
  if (now - prev < COOLDOWN_MS) return;
  recentActions.set(key, now);

  const payload = JSON.stringify({ event, path });
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/action", blob)) return;
    }
  } catch {
    // Fall back to keepalive fetch
  }

  try {
    fetch("/api/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never interrupt user navigation
  }
}
