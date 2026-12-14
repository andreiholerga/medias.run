import { useEffect, useRef } from "react";
import { ExternalLink, Users } from "lucide-react";

const EMBED_SCRIPT_SRC = "https://cronohub.ro/embed.js?v=3";

export default function CronoHubParticipants({
  slug = "medias-summer-trails-2027",
  eventTitle = "Mediaș Summer Trails 2027",
  theme = "light",
}) {
  const sectionRef = useRef(null);
  const hostRef = useRef(null);
  const participantsUrl = `https://cronohub.ro/events/${encodeURIComponent(slug)}/participants`;

  useEffect(() => {
    const host = hostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    let scriptEl = null;
    let mounted = false;

    const mountEmbed = () => {
      if (mounted) return;
      mounted = true;

      // Populate container imperatively so React never reconciles DOM mutated by CronoHub's embed.js
      host.innerHTML = "";
      const box = document.createElement("div");
      box.setAttribute("data-cronohub-participants", slug);
      if (theme === "light" || theme === "dark") {
        box.setAttribute("data-cronohub-theme", theme);
      }

      const fallbackLink = document.createElement("a");
      fallbackLink.href = participantsUrl;
      fallbackLink.target = "_blank";
      fallbackLink.rel = "noopener noreferrer";
      fallbackLink.textContent = `Participanți ${eventTitle}`;
      fallbackLink.className =
        "inline-flex items-center justify-center my-8 px-6 py-3 bg-[#ff751f] text-ink font-display font-bold uppercase tracking-wide text-sm hover:bg-ink hover:text-paper transition-colors";
      box.appendChild(fallbackLink);
      host.appendChild(box);

      scriptEl = document.createElement("script");
      scriptEl.src = EMBED_SCRIPT_SRC;
      scriptEl.async = true;
      host.appendChild(scriptEl);
    };

    if (typeof IntersectionObserver === "undefined") {
      mountEmbed();
      return () => {
        if (scriptEl?.parentNode) scriptEl.parentNode.removeChild(scriptEl);
        host.innerHTML = "";
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          mountEmbed();
          io.disconnect();
        }
      },
      { rootMargin: "320px" },
    );
    io.observe(section);

    return () => {
      io.disconnect();
      if (scriptEl?.parentNode) scriptEl.parentNode.removeChild(scriptEl);
      host.innerHTML = "";
    };
  }, [slug, eventTitle, theme, participantsUrl]);

  return (
    <section
      id="participanti"
      ref={sectionRef}
      className="max-w-5xl mx-auto px-6 pb-16 scroll-mt-24"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#c94e00] mb-1.5">
            <Users className="w-3.5 h-3.5" />
            Lista live · CronoHub
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-black uppercase text-ink">
            Participanți înscriși MST 2027<span className="text-trail">.</span>
          </h2>
          <p className="text-sm text-ink/70 mt-1 max-w-xl">
            Vezi în timp real cine s-a înscris la cele patru probe ale competiției Mediaș Summer
            Trails 2027.
          </p>
        </div>

        <a
          href={participantsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 border border-ink/20 bg-white px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wide text-ink hover:border-[#ff751f] hover:text-[#c94e00] transition-colors"
        >
          Deschide pe CronoHub
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="bg-white border border-ink/15 border-t-4 border-t-[#ff751f] shadow-sm overflow-hidden">
        <div ref={hostRef} className="w-full min-h-[240px] text-center" />
      </div>
    </section>
  );
}
