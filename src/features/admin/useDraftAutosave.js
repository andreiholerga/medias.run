import { useEffect, useRef, useState } from "react";

const STORAGE_PREFIX = "medias_admin_draft_v1:";
const LOCAL_DEBOUNCE_MS = 400;
const SERVER_AUTOSAVE_MS = 30_000; // 30 secunde

export function getDraftKey(entity, id) {
  return `${STORAGE_PREFIX}${entity}:${id || "new"}`;
}

export function readLocalDraft(entity, id) {
  try {
    const raw = localStorage.getItem(getDraftKey(entity, id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeLocalDraft(entity, id, data) {
  try {
    localStorage.setItem(
      getDraftKey(entity, id),
      JSON.stringify({ savedAt: Date.now(), data }),
    );
  } catch {}
}

export function clearLocalDraft(entity, id) {
  try {
    localStorage.removeItem(getDraftKey(entity, id));
  } catch {}
}

export function listLocalDrafts(entity) {
  const prefix = `${STORAGE_PREFIX}${entity}:`;
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(prefix)) continue;
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed?.data) {
        out.push({
          key: k,
          id: k.slice(prefix.length),
          savedAt: parsed.savedAt,
          data: parsed.data,
        });
      }
    }
  } catch {}
  return out.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
}

export function formatSaveTime(ts) {
  if (!ts) return "";
  return new Intl.DateTimeFormat("ro-RO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(ts));
}

/**
 * Autosave în 2 straturi:
 * 1) Instant (400ms) în localStorage — 0 cereri pe Cloudflare, nu se pierde nimic la ieșire bruscă.
 * 2) Periodic la 30s în Cloudflare D1 ca draft pentru elemente noi sau ciorne existente
 *    (folosește ultimul snapshot al formularului fără să reseteze timerul la fiecare tastă).
 */
export function useDraftAutosave({
  entity,
  active,
  form,
  dirty,
  canServerSave,
  serializeForLocal,
  onServerSave,
}) {
  const [state, setState] = useState({ status: "idle", savedAt: null, message: "" });
  const [syncTick, setSyncTick] = useState(0);
  const inFlightRef = useRef(false);
  const latestFormRef = useRef(form);
  latestFormRef.current = form;
  const onServerSaveRef = useRef(onServerSave);
  onServerSaveRef.current = onServerSave;
  const serializeRef = useRef(serializeForLocal);
  serializeRef.current = serializeForLocal;

  useEffect(() => {
    if (!active) {
      setState({ status: "idle", savedAt: null, message: "" });
    }
  }, [active]);

  // Layer 1: LocalStorage autosave (400ms)
  useEffect(() => {
    if (!active || !dirty) return;
    setState((prev) =>
      prev.status === "saving" ? prev : { ...prev, status: "pending", message: "" },
    );

    const timer = setTimeout(() => {
      const payload = serializeRef.current ? serializeRef.current(form) : form;
      writeLocalDraft(entity, form.id, payload);
      const now = Date.now();
      if (form.status === "published") {
        setState({
          status: "local",
          savedAt: now,
          message: "Salvat local (apasă Publică pentru a actualiza pagina live)",
        });
      } else if (!canServerSave) {
        setState({
          status: "local",
          savedAt: now,
          message: "Salvat local — adaugă un titlu pentru sincronizare în D1",
        });
      } else {
        setState({
          status: "local",
          savedAt: now,
          message: `Salvat local la ${formatSaveTime(now)} · sincronizare D1 la 30s`,
        });
      }
    }, LOCAL_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [active, dirty, entity, form, canServerSave]);

  // Layer 2: Server D1 draft autosave (la 30s cât timp există modificări nesincronizate)
  const shouldScheduleServer = Boolean(active && dirty && canServerSave && form.status !== "published");

  useEffect(() => {
    if (!shouldScheduleServer) return;

    const timer = setTimeout(async () => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setState((prev) => ({ ...prev, status: "saving", message: "" }));
      try {
        await onServerSaveRef.current(latestFormRef.current);
        setState({
          status: "saved",
          savedAt: Date.now(),
          message: "",
        });
        setSyncTick((n) => n + 1);
      } catch (err) {
        setState({
          status: "error",
          savedAt: Date.now(),
          message: err?.message || "Salvat doar local (eroare sincronizare server).",
        });
      } finally {
        inFlightRef.current = false;
      }
    }, SERVER_AUTOSAVE_MS);

    return () => clearTimeout(timer);
  }, [shouldScheduleServer, form.id, syncTick]);

  // Avertizare doar cât timp un request spre server e efectiv în zbor
  useEffect(() => {
    if (!active || state.status !== "saving") return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active, state.status]);

  return { autosaveState: state, setAutosaveState: setState };
}
