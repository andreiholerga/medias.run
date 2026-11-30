import { useEffect, useState } from "react";
import api from "../../services/api.js";
import { formatShortDateRo } from "../../utils/formatDate.js";

export function useDynamicRaces() {
  const [races, setRaces] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/races")
      .then((res) => {
        if (cancelled) return;
        const mapped = (res?.items || []).map((r) => ({
          slug: r.slug,
          href: `/concurs/${r.slug}`,
          external: false,
          eyebrow: r.eyebrow || "Mediaș",
          title: r.title,
          img: r.cover_url || "/images/hero1.webp",
          date: (r.date_label || formatShortDateRo(r.event_date)).toUpperCase(),
        }));
        setRaces(mapped);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return races;
}
