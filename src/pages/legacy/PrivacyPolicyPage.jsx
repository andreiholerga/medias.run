import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import usePageMeta from "../../utils/usePageMeta.js";
import { STATIC_META } from "../../shared/routeMeta.js";

export default function PrivacyPolicyPage() {
  usePageMeta(STATIC_META["/politica-confidentialitate"]);

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 md:py-20">
      <Link to="/" className="inline-flex items-center gap-1.5 text-trail font-semibold mb-6 hover:underline">
        <ArrowLeft className="w-4 h-4" />
        Înapoi la prima pagină
      </Link>
      <h1 className="font-display text-4xl md:text-5xl font-black uppercase mb-4">
        Politică de <span className="text-trail">Confidențialitate</span>
      </h1>
      <p className="text-ink/50 mb-10">Ultima actualizare: 2026</p>

      <div className="space-y-8 text-ink/75 leading-relaxed">
        <section>
          <h2 className="font-display font-bold text-trail text-lg mb-2">1. Cine suntem</h2>
          <p>
            Site-ul <strong className="text-ink">medias.run</strong> aparține comunității și
            Asociației <strong className="text-ink">Binderbubi Run &amp; Hike</strong> din Mediaș.
            Ne puteți contacta la adresa de email: <strong className="text-ink">medias.run@gmail.com</strong>.
          </p>
        </section>
        <section>
          <h2 className="font-display font-bold text-trail text-lg mb-2">2. Ce date colectăm</h2>
          <p>
            Site-ul public nu colectează date cu caracter personal (nume, telefon, adrese) de la
            vizitatori. Numărăm vizitele în mod anonim, printr-un contor agregat pe zi, fără
            cookie-uri de urmărire, adrese IP sau identificatori personali.
          </p>
        </section>
        <section>
          <h2 className="font-display font-bold text-trail text-lg mb-2">3. Module Cookie</h2>
          <p>
            Nu utilizăm cookie-uri de marketing sau publicitate. Pot fi utilizate exclusiv cookie-uri
            tehnice, strict necesare pentru securitatea infrastructurii (Cloudflare) sau sesiunea
            zonei interne de administrare.
          </p>
        </section>
        <section>
          <h2 className="font-display font-bold text-trail text-lg mb-2">4. Servicii terțe</h2>
          <p>
            Site-ul conține link-uri către platforme externe (Facebook, formulare de înscriere,
            hărți OpenStreetMap). Vă rugăm să consultați politicile de confidențialitate ale
            respectivelor servicii.
          </p>
        </section>
        <section>
          <h2 className="font-display font-bold text-trail text-lg mb-2">5. Contact</h2>
          <p>
            Pentru orice întrebări legate de protecția datelor, ne puteți scrie la{" "}
            <strong className="text-ink">medias.run@gmail.com</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
