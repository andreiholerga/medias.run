import { Link } from "react-router-dom";
import { Mail, MapPin, ExternalLink } from "lucide-react";
import TopoDivider from "../ui/TopoDivider.jsx";
import VisitStats from "./VisitStats.jsx";

export default function Footer() {
  return (
    <footer className="bg-ink text-paper/80 mt-auto">
      <TopoDivider tone="paper" className="opacity-35" />

      <div className="max-w-6xl mx-auto px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-10 text-sm">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <img src="/images/logo-brh.webp" width={40} height={40} loading="lazy" decoding="async" alt="Asociația Binderbubi Run & Hike" className="h-10 w-10 object-contain" />
            <img src="/images/logo-bbr-mascot.webp" width={40} height={40} loading="lazy" decoding="async" alt="Binderbubi Backyard Running" className="h-10 w-10 object-contain" />
          </div>
          <p className="text-paper/75 max-w-md leading-relaxed">
            Asociația <strong className="text-paper">Binderbubi Run &amp; Hike</strong> — comunitatea de
            alergare, drumeție și solidaritate din Mediaș. Mișcare în aer liber, trasee locale și
            evenimente caritabile pentru comunitate.
          </p>
        </div>

        <div>
          <p className="font-display text-xs font-bold tracking-[0.22em] uppercase text-paper/70 mb-4">
            Navigație
          </p>
          <ul className="space-y-2.5">
            <li>
              <Link to="/" className="hover:text-trail-light transition-colors">
                Asociația Run &amp; Hike
              </Link>
            </li>
            <li>
              <Link to="/alergari" className="hover:text-trail-light transition-colors">
                Alergări săptămânale &amp; Trasee
              </Link>
            </li>
            <li>
              <Link to="/summertrails" className="hover:text-trail-light transition-colors">
                Mediaș Summer Trails 2027 (MST)
              </Link>
            </li>
            <li>
              <Link to="/galerie" className="hover:text-trail-light transition-colors">
                Galerie Foto
              </Link>
            </li>
            <li>
              <Link to="/bursele-specialistilor" className="hover:text-trail-light transition-colors">
                Bursele Specialiștilor
              </Link>
            </li>
            <li>
              <Link to="/parteneriat" className="hover:text-trail-light transition-colors">
                Parteneriat companii
              </Link>
            </li>
            <li>
              <Link to="/articole" className="hover:text-trail-light transition-colors">
                Articole &amp; Noutăți
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-trail-light transition-colors">
                Întrebări frecvente
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-display text-xs font-bold tracking-[0.22em] uppercase text-paper/70 mb-4">
            Contact &amp; Social
          </p>
          <ul className="space-y-2.5">
            <li className="flex items-center gap-2 text-paper/75">
              <MapPin className="w-4 h-4 text-trail-light shrink-0" />
              <span>Mediaș, Jud. Sibiu</span>
            </li>
            <li>
              <a
                href="mailto:medias.run@gmail.com"
                className="inline-flex items-center gap-2 hover:text-trail-light transition-colors"
              >
                <Mail className="w-4 h-4 text-trail-light shrink-0" />
                <span>medias.run@gmail.com</span>
              </a>
            </li>
            <li>
              <a
                href="https://www.facebook.com/people/Binderbubi-Backyard-Running/61571813673482/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:text-trail-light transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-trail-light shrink-0" />
                <span>Facebook Community</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <VisitStats />

      <div className="border-t border-paper/10">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-paper/70">
          <p>&copy; {new Date().getFullYear()} Asociația Binderbubi Run &amp; Hike.</p>
          <div className="flex items-center gap-4">
            <Link to="/politica-confidentialitate" className="hover:text-trail-light transition-colors">
              Politică de Confidențialitate
            </Link>
            <span className="text-paper/20">|</span>
            <a
              href="https://github.com/andreiholerga"
              target="_blank"
              rel="noreferrer"
              className="hover:text-trail-light transition-colors"
            >
              Developed by Andrei Holerga
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
