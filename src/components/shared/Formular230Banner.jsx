import { ArrowRight, Heart } from "lucide-react";
import Formular230 from "./Formular230.jsx";

export default function Formular230Banner() {
  return (
    <div className="bg-trail text-paper border-b border-ink/15">
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-sm">
          <span className="inline-flex items-center gap-1.5 bg-ink text-paper font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1">
            <Heart className="w-3.5 h-3.5 text-trail-light" />
            Formular 230
          </span>
          <p className="font-body text-paper leading-snug">
            <strong className="font-semibold">Redirecționează 3,5%</strong> din impozitul pe venit
            către Asociația Binderbubi Run &amp; Hike — gratuit, în 2 minute.
          </p>
        </div>

        <Formular230 className="inline-flex items-center gap-1.5 shrink-0 bg-paper text-ink font-display font-bold uppercase tracking-wide text-xs px-4 py-2 hover:bg-ink hover:text-paper transition-colors">
          Redirecționează 3,5%
          <ArrowRight className="w-3.5 h-3.5" />
        </Formular230>
      </div>
    </div>
  );
}
