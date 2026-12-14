import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Eye } from "lucide-react";
import { formatShortDateRo } from "../../utils/formatDate.js";

export default function ArticleCard({ article, headingLevel = "h2" }) {
  const Heading = headingLevel;
  return (
    <Link
      to={`/articole/${article.slug}`}
      className="group flex flex-col bg-white border border-ink/10 hover:border-trail hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden"
    >
      <div className="relative aspect-[16/10] bg-ink/5 overflow-hidden">
        {article.cover_url ? (
          <img
            src={article.cover_url}
            alt={article.title}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-ink flex items-center justify-center p-6">
            <img src="/images/logo-brh.webp" alt="" className="h-14 w-auto opacity-80" />
          </div>
        )}
        {article.category && (
          <span className="absolute top-3 left-3 bg-trail text-paper font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1">
            {article.category}
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-mist mb-2">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-trail/80" />
            {formatShortDateRo(article.published_at)}
          </span>
          {Number(article.views) >= 10 && (
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-trail/80" />
              {Number(article.views).toLocaleString("ro-RO")}
            </span>
          )}
        </div>
        <Heading className="font-display font-bold text-2xl leading-tight text-ink group-hover:text-trail transition-colors mb-2 break-words [overflow-wrap:anywhere]">
          {article.title}
        </Heading>
        {article.excerpt && (
          <p className="text-sm text-ink/70 leading-relaxed line-clamp-3 mb-4 break-words [overflow-wrap:anywhere]">{article.excerpt}</p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs tracking-wide text-trail">
          Citește articolul
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
