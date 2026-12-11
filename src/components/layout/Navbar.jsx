import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { to: "/", label: "Acasă", exact: true },
  { to: "/asociatie", label: "Asociație" },
  { to: "/#evenimenteBRH", label: "Evenimente" },
  { to: "/trasee", label: "Trasee" },
  { to: "/galerie", label: "Galerie" },
  { to: "/articole", label: "Articole" },
  { to: "/faq", label: "FAQ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    const id = requestAnimationFrame(() => {
      document.body.style.overflow = "";
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.body.style.overflow = "";
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function toggle() {
    setOpen((prev) => {
      const next = !prev;
      document.body.style.overflow = next ? "hidden" : "";
      return next;
    });
  }

  function isActive(link) {
    if (link.to.includes("#")) return false;
    return link.exact ? pathname === link.to : pathname.startsWith(link.to);
  }

  return (
    <header
      className={`sticky top-0 z-[1000] transition-colors duration-200 ${
        scrolled
          ? "bg-paper/98 md:bg-paper/95 md:backdrop-blur-md border-b border-ink/10 shadow-sm"
          : "bg-paper/95 md:bg-paper/85 border-b border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between px-5 md:px-8 h-16 md:h-[72px]">
        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/" aria-label="Binderbubi Backyard Running — Acasă" className="flex items-center">
            <img
              src="/logo/logo.webp"
              width={44}
              height={44}
              decoding="async"
              alt="Binderbubi Backyard Running"
              className="h-10 md:h-11 w-10 md:w-11 object-contain"
            />
          </Link>
          <span className="h-6 w-px bg-ink/15" aria-hidden="true" />
          <Link to="/asociatie" aria-label="Asociația Binderbubi Run & Hike" className="flex items-center">
            <img
              src="/images/logo-brh.webp"
              width={44}
              height={44}
              decoding="async"
              alt="Binderbubi Run & Hike"
              className="h-10 md:h-11 w-10 md:w-11 object-contain"
            />
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Navigație principală">
          {NAV_LINKS.map((link) => {
            const active = isActive(link);
            return (
              <Link
                key={link.label}
                to={link.to}
                className={`relative font-display font-bold uppercase tracking-wide text-sm transition-colors after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:bg-trail after:transition-all ${
                  active
                    ? "text-trail after:w-full"
                    : "text-ink/85 hover:text-trail after:w-0 hover:after:w-full"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/#contact"
            className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide text-xs px-5 py-2.5 hover:bg-ink transition-colors"
          >
            Alătură-te
          </Link>
        </div>

        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-ink hover:text-trail transition-colors z-[1100]"
          onClick={toggle}
          aria-label={open ? "Închide meniul" : "Deschide meniul"}
          aria-expanded={open}
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile overlay */}
      <div
        className={`lg:hidden fixed inset-0 bg-ink/50 transition-opacity duration-200 z-[1040] ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={toggle}
        aria-hidden="true"
      />
      <nav
        aria-label="Meniu mobil"
        className={`lg:hidden fixed top-0 right-0 h-screen w-[80%] max-w-xs bg-paper z-[1050] shadow-2xl transition-transform duration-300 flex flex-col pt-20 px-6 pb-8 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col divide-y divide-ink/10">
          {NAV_LINKS.map((link) => {
            const active = isActive(link);
            return (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => {
                  setOpen(false);
                  document.body.style.overflow = "";
                }}
                className={`py-4 font-display font-bold uppercase tracking-wide text-lg transition-colors ${
                  active ? "text-trail" : "text-ink hover:text-trail"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <Link
          to="/#contact"
          onClick={() => {
            setOpen(false);
            document.body.style.overflow = "";
          }}
          className="mt-auto w-full text-center bg-trail text-paper font-display font-bold uppercase tracking-wide py-3.5 hover:bg-ink transition-colors"
        >
          Alătură-te comunității
        </Link>
      </nav>
    </header>
  );
}
