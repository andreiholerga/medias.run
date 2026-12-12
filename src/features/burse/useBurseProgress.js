import { useEffect, useState } from "react";
import api from "../../services/api.js";

export const DEFAULT_BURSE_PROGRESS = {
  raised: 10436,
  goal: 30000,
  updated_at: null,
};

export function formatLei(value) {
  const num = Number(value) || 0;
  const hasDecimals = Math.abs(num - Math.round(num)) > 0.001;
  return new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(num);
}

export function useBurseProgress() {
  const [progress, setProgress] = useState(DEFAULT_BURSE_PROGRESS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/burse-progress")
      .then((res) => {
        if (!cancelled && res && Number.isFinite(Number(res.raised)) && Number.isFinite(Number(res.goal))) {
          setProgress({
            raised: Number(res.raised),
            goal: Number(res.goal),
            updated_at: res.updated_at || null,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { ...progress, loaded };
}
