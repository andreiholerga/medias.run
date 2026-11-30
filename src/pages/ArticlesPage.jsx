import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import api from "../services/api.js";
import ArticleCard from "../features/articles/ArticleCard.jsx";
import usePageMeta from "../utils/usePageMeta.js";

export default function ArticlesPage() {
  usePageMeta({
    title: "Articole & Noutăți | Binderbubi Run & Hike",
    description:
      "Noutăți, povești din comunitate, rapoarte de cursă și anunțuri ale Asociației Binderbubi Run & Hike Mediaș.",
  });

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Toate");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/articles")
      .then((res) => {
        if (!cancelled) setArticles(res?.items || []);
      })
      .catch(() => {
        if (!cancelled) setArticles([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set(["Toate"]);
    for (const a of articles) {
      if (a.category) set.add(a.category);
    }
    return [...set];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const catOk = category === "Toate" || a.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        (a.title || "").toLowerCase().includes(q) ||
        (a.excerpt || "").toLowerCase().includes(q) ||
        (a.category || "").toLowerCase().includes(q)
      );
    });
  }, [articles, query, category]);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-20">
      <div className="mb-10">
        <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
          Blog &amp; Noutăți
        </span>
        <h1 className="font-display text-4xl md:text-6xl font-black uppercase leading-none mb-3">
          Articole <span className="text-trail">Comunitate</span>
        </h1>
        <p className="text-ink/70 max-w-2xl leading-relaxed">
          Povești de pe poteci, anunțuri oficiale ale asociației, sfaturi pentru alergători și
          vești despre proiectele caritabile din Mediaș.
        </p>
      </div>

      {/* Search & Category filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Caută articole..."
            aria-label="Caută articole"
            className="w-full bg-white border border-ink/15 pl-10 pr-9 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:border-trail outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Șterge căutarea"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-trail"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrează după categorie">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 font-display font-bold uppercase tracking-wide text-xs border transition-colors ${
                  category === cat
                    ? "bg-trail text-paper border-trail"
                    : "bg-white text-ink/75 border-ink/15 hover:border-trail"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-ink/10 p-5 animate-pulse">
              <div className="aspect-[16/10] bg-ink/10 mb-4" />
              <div className="h-3 w-24 bg-ink/10 mb-3" />
              <div className="h-6 w-3/4 bg-ink/10 mb-2" />
              <div className="h-4 w-full bg-ink/5" />
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <ArticleCard key={article.id || article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-ink/10 p-10 text-center max-w-xl mx-auto">
          <p className="font-display text-2xl font-bold uppercase mb-2">
            {articles.length === 0 ? "În curând articole noi" : "Niciun articol găsit"}
          </p>
          <p className="text-sm text-ink/65">
            {articles.length === 0
              ? "Revenim în curând cu povești și noutăți din comunitatea Binderbubi Run & Hike."
              : "Încearcă un alt termen de căutare sau selectează o altă categorie."}
          </p>
        </div>
      )}
    </div>
  );
}
