import { useEffect, useState } from "react";
import api from "../../services/api.js";

export const MONTH_LABELS_RO = [
  "IAN",
  "FEB",
  "MAR",
  "APR",
  "MAI",
  "IUN",
  "IUL",
  "AUG",
  "SEP",
  "OCT",
  "NOI",
  "DEC",
];

export const EMPTY_MONTHLY_TRANSFERS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

export const DEFAULT_BURSE_PROGRESS = {
  raised: 10672,
  goal: 30000,
  transfer_year: 2027,
  transfer_goal: 24000,
  monthly_transfers: [...EMPTY_MONTHLY_TRANSFERS],
  updated_at: null,
};

export function normalizeMonthlyTransfers(raw) {
  if (!Array.isArray(raw) || raw.length !== 12) return [...EMPTY_MONTHLY_TRANSFERS];
  return raw.map((v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
  });
}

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
          const yearNum = Number(res.transfer_year);
          const tGoalNum = Number(res.transfer_goal);
          setProgress({
            raised: Number(res.raised),
            goal: Number(res.goal),
            transfer_year:
              Number.isInteger(yearNum) && yearNum >= 2020 && yearNum <= 2100
                ? yearNum
                : DEFAULT_BURSE_PROGRESS.transfer_year,
            transfer_goal:
              Number.isFinite(tGoalNum) && tGoalNum > 0
                ? tGoalNum
                : DEFAULT_BURSE_PROGRESS.transfer_goal,
            monthly_transfers: normalizeMonthlyTransfers(res.monthly_transfers),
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
