import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Check, Clock, Eye, Share2 } from "lucide-react";
import api from "../services/api.js";
import { scrollTopInstant } from "../components/layout/ScrollManager.jsx";
import { estimateReadingMinutes, formatDateRo } from "../utils/formatDate.js";
import usePageMeta from "../utils/usePageMeta.js";
import ArticleCard from "../features/articles/ArticleCard.jsx";

const MarkdownContent = lazy(() => import("../components/shared/MarkdownContent.jsx"));

function ArticleBody({ content, onReady }) {
  useLayoutEffect(() => {
    onReady?.();
  }, [onReady, content]);
  return <MarkdownContent content={content} />;
}

function readBootstrappedArticle(slug) {
  try {
    const boot = window.__INITIAL_DATA__;
    if (boot?.type === "article" && boot.slug === slug && boot.item) {
      return boot.item;
    }
  } catch {}
  return null;
}

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const initial = readBootstrappedArticle(slug);
  const [article, setArticle] = useState(initial);
  const [loading, setLoading] = useState(!initial);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [related, setRelated] = useState([]);
  const userScrolledRef = useRef(false);

  useEffect(() => {
    userScrolledRef.current = false;
    const markScrolled = () => {
      userScrolledRef.current = true;
    };
    window.addEventListener("touchstart", markScrolled, { passive: true, once: true });
    window.addEventListener("wheel", markScrolled, { passive: true, once: true });
    window.addEventListener("keydown", markScrolled, { passive: true, once: true });
    return () => {
      window.removeEventListener("touchstart", markScrolled);
      window.removeEventListener("wheel", markScrolled);
      window.removeEventListener("keydown", markScrolled);
    };
  }, [slug]);

  function ensureTopIfUntouched() {
    if (!userScrolledRef.current && !window.location.hash && window.scrollY > 0) {
      scrollTopInstant();
    }
  }

  usePageMeta({
    title: article ? `${article.title} | Binderbubi Run & Hike` : "Articol | Binderbubi Run & Hike",
    description: article?.excerpt || undefined,
    noindex: notFound,
  });

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/articles")
      .then((res) => {
        if (!cancelled) {
          setRelated((res?.items || []).filter((a) => a.slug !== slug).slice(0, 2));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    const boot = readBootstrappedArticle(slug);
    if (boot) {
      setArticle(boot);
      setLoading(false);
      setNotFound(false);
      try {
        delete window.__INITIAL_DATA__;
      } catch {}
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    api
      .get(`/api/articles/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!cancelled) setArticle(res?.item || null);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Ensure mobile browsers always start at the top once the article content replaces the loading skeleton
  useLayoutEffect(() => {
    if (!loading && article) {
      ensureTopIfUntouched();
    }
  }, [loading, article?.slug]);

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 min-h-[100dvh] animate-pulse space-y-5">
        <div className="h-4 w-32 bg-ink/10" />
        <div className="h-12 w-3/4 bg-ink/10" />
        <div className="aspect-[16/9] bg-ink/10" />
        <div className="h-64 bg-white border border-ink/10" />
      </div>
    );
  }

  if (notFound || !article) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 min-h-[70vh] text-center">
        <h1 className="font-display text-4xl font-black uppercase mb-3">Articol negăsit</h1>
        <p className="text-ink/70 mb-8">Acest articol nu există sau nu este publicat încă.</p>
        <Link
          to="/articole"
          className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-3.5 hover:bg-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Înapoi la articole
        </Link>
      </div>
    );
  }

  const readMins = estimateReadingMinutes(article.content);

  return (
    <article className="max-w-3xl mx-auto px-6 py-12 md:py-18">
      <Link
        to="/articole"
        className="inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs tracking-wide text-trail hover:text-ink transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Toate articolele
      </Link>

      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-mist mb-4">
          {article.category && (
            <span className="bg-trail text-paper font-bold uppercase tracking-widest px-2.5 py-1 text-[10px]">
              {article.category}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-trail" />
            {formatDateRo(article.published_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-trail" />
            {readMins} min lectură
          </span>
          {Number(article.views) >= 10 && (
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-trail" />
              {Number(article.views).toLocaleString("ro-RO")} vizualizări
            </span>
          )}
        </div>

        <h1 className="font-display text-4xl md:text-6xl font-black uppercase leading-[0.98] text-ink mb-4 break-words [overflow-wrap:anywhere]">
          {article.title}
        </h1>
        {article.excerpt && (
          <p className="text-lg md:text-xl text-ink/70 leading-relaxed break-words [overflow-wrap:anywhere]">
            {article.excerpt}
          </p>
        )}
      </header>

      {article.cover_url && (
        <div className="mb-10 border border-ink/10 bg-ink/5 overflow-hidden aspect-[16/9]">
          <img
            src={article.cover_url}
            alt={article.title}
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="bg-white border border-ink/10 p-6 md:p-10 overflow-hidden">
        <Suspense
          fallback={
            <div className="space-y-4 animate-pulse py-4">
              <div className="h-4 w-full bg-ink/10" />
              <div className="h-4 w-11/12 bg-ink/10" />
              <div className="h-4 w-4/5 bg-ink/10" />
              <div className="h-4 w-full bg-ink/10" />
            </div>
          }
        >
          <ArticleBody content={article.content} onReady={ensureTopIfUntouched} />
        </Suspense>
      </div>

      <footer className="mt-8 pt-6 border-t border-ink/10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/articole"
            className="inline-flex items-center gap-1.5 font-display font-bold uppercase text-sm text-ink hover:text-trail transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Înapoi la articole
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 border border-ink/15 bg-white px-4 py-2 text-xs font-display font-bold uppercase tracking-wide hover:border-trail hover:text-trail transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-moss" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? "Link copiat!" : "Copiază link-ul"}
          </button>
        </div>

        <div className="bg-white border border-ink/10 p-5 flex flex-wrap items-center justify-between gap-3 text-xs font-display font-bold uppercase tracking-wide">
          <span className="text-mist font-mono">Explorează pe medias.run:</span>
          <div className="flex flex-wrap gap-4">
            <Link to="/summertrails" className="text-trail hover:text-ink transition-colors">
              Mediaș Summer Trails 2027
            </Link>
            <Link to="/alergari" className="text-ink hover:text-trail transition-colors">
              Alergări săptămânale &amp; Trasee GPX
            </Link>
            <Link to="/bursele-specialistilor" className="text-ink hover:text-trail transition-colors">
              Bursele Specialiștilor
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-label="Alte articole din comunitate">
            <h2 className="font-display text-2xl font-black uppercase text-ink mb-4">
              Alte articole din comunitate<span className="text-trail">.</span>
            </h2>
            <div className="grid sm:grid-cols-2 gap-5">
              {related.map((item) => (
                <ArticleCard key={item.id || item.slug} article={item} headingLevel="h3" />
              ))}
            </div>
          </section>
        )}
      </footer>
    </article>
  );
}
