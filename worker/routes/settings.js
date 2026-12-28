import { isAuthorized } from "../lib/auth.js";
import { isSameOrigin, json, readJsonBody } from "../lib/response.js";

const SETTING_KEY = "burse_progress";
const ZERO_MONTHS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

export const DEFAULT_BURSE_PROGRESS = {
  raised: 10672,
  goal: 30000,
  transfer_year: 2027,
  transfer_goal: 24000,
  monthly_transfers: [...ZERO_MONTHS],
};

const CREATE_TABLE_SQL = `CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;

function parseAmount(raw, { fieldName, allowZero = false }) {
  const cleaned = typeof raw === "string" ? raw.replace(/\s+/g, "").replace(",", ".") : raw;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    throw Object.assign(new Error(`${fieldName} trebuie să fie un număr valid.`), { status: 400 });
  }
  if (allowZero ? num < 0 : num <= 0) {
    throw Object.assign(
      new Error(allowZero ? `${fieldName} nu poate fi negativ.` : `${fieldName} trebuie să fie mai mare ca 0.`),
      { status: 400 },
    );
  }
  if (num > 100_000_000) {
    throw Object.assign(new Error(`${fieldName} depășește limita admisă.`), { status: 400 });
  }
  return Math.round(num * 100) / 100;
}

function parseYear(raw) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 2020 || num > 2100) {
    throw Object.assign(new Error("Anul calendarului trebuie să fie între 2020 și 2100."), { status: 400 });
  }
  return num;
}

function parseMonthlyTransfers(raw) {
  if (!Array.isArray(raw) || raw.length !== 12) {
    throw Object.assign(new Error("Calendarul transferurilor trebuie să conțină exact 12 luni."), { status: 400 });
  }
  return raw.map((val, idx) =>
    parseAmount(val === "" || val === null || val === undefined ? 0 : val, {
      fieldName: `Transferul pentru luna ${idx + 1}`,
      allowZero: true,
    }),
  );
}

function normalizeStoredMonths(raw) {
  if (!Array.isArray(raw) || raw.length !== 12) return [...ZERO_MONTHS];
  return raw.map((v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
  });
}

function parseStoredValue(rawValue) {
  try {
    const parsed = JSON.parse(rawValue);
    const raised = Number(parsed?.raised);
    const goal = Number(parsed?.goal);
    if (Number.isFinite(raised) && raised >= 0 && Number.isFinite(goal) && goal > 0) {
      const yearNum = Number(parsed?.transfer_year);
      const transfer_year =
        Number.isInteger(yearNum) && yearNum >= 2020 && yearNum <= 2100
          ? yearNum
          : DEFAULT_BURSE_PROGRESS.transfer_year;
      const tGoalNum = Number(parsed?.transfer_goal);
      const transfer_goal =
        Number.isFinite(tGoalNum) && tGoalNum > 0
          ? Math.round(tGoalNum * 100) / 100
          : DEFAULT_BURSE_PROGRESS.transfer_goal;
      const monthly_transfers = normalizeStoredMonths(parsed?.monthly_transfers);
      return { raised, goal, transfer_year, transfer_goal, monthly_transfers };
    }
  } catch {
    // Fallback to defaults
  }
  return {
    ...DEFAULT_BURSE_PROGRESS,
    monthly_transfers: [...ZERO_MONTHS],
  };
}

export async function readBurseProgress(env) {
  if (!env?.DB) return { ...DEFAULT_BURSE_PROGRESS, updated_at: null };
  try {
    const row = await env.DB.prepare("SELECT value, updated_at FROM site_settings WHERE key = ?1")
      .bind(SETTING_KEY)
      .first();
    if (!row) {
      return { ...DEFAULT_BURSE_PROGRESS, updated_at: null };
    }
    return { ...parseStoredValue(row.value), updated_at: row.updated_at || null };
  } catch (err) {
    if (String(err?.message || "").toLowerCase().includes("no such table")) {
      return { ...DEFAULT_BURSE_PROGRESS, updated_at: null };
    }
    throw err;
  }
}

export async function handleSettings(request, env, url) {
  const { pathname } = url;

  if (pathname === "/api/burse-progress" && request.method === "GET") {
    const data = await readBurseProgress(env);
    return json(data, { headers: { "cache-control": "no-store" } });
  }

  if (pathname === "/api/admin/burse-progress") {
    if (!(await isAuthorized(request, env))) {
      return json({ error: "Neautorizat." }, { status: 401, headers: { "cache-control": "no-store" } });
    }

    if (request.method === "GET") {
      const data = await readBurseProgress(env);
      return json(data, { headers: { "cache-control": "no-store" } });
    }

    if (request.method === "PUT") {
      if (!isSameOrigin(request, url, { requireOrigin: true })) {
        return json({ error: "Origine nepermisă." }, { status: 403 });
      }
      const body = await readJsonBody(request, 8192);
      const existing = await readBurseProgress(env);
      const raised = parseAmount(body?.raised, { fieldName: "Suma strânsă", allowZero: true });
      const goal = parseAmount(body?.goal, { fieldName: "Obiectivul", allowZero: false });
      const transfer_year =
        body?.transfer_year !== undefined
          ? parseYear(body.transfer_year)
          : existing.transfer_year;
      const transfer_goal =
        body?.transfer_goal !== undefined
          ? parseAmount(body.transfer_goal, { fieldName: "Obiectivul transferurilor", allowZero: false })
          : existing.transfer_goal;
      const monthly_transfers =
        body?.monthly_transfers !== undefined
          ? parseMonthlyTransfers(body.monthly_transfers)
          : existing.monthly_transfers;
      const payload = JSON.stringify({ raised, goal, transfer_year, transfer_goal, monthly_transfers });

      const upsert = () =>
        env.DB.prepare(
          `INSERT INTO site_settings (key, value, updated_at)
           VALUES (?1, ?2, datetime('now'))
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
        )
          .bind(SETTING_KEY, payload)
          .run();

      try {
        await upsert();
      } catch (err) {
        if (String(err?.message || "").toLowerCase().includes("no such table")) {
          await env.DB.prepare(CREATE_TABLE_SQL).run();
          await upsert();
        } else {
          throw err;
        }
      }

      const fresh = await readBurseProgress(env);
      return json({ ok: true, ...fresh }, { headers: { "cache-control": "no-store" } });
    }

    return json({ error: "Metodă nepermisă." }, { status: 405 });
  }

  return null;
}
