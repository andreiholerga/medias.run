import { useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import ScrollManager from "../components/layout/ScrollManager.jsx";
import { LightboxProvider } from "../components/shared/Lightbox.jsx";
import MstBanner from "../components/shared/MstBanner.jsx";
import Formular230Banner from "../components/shared/Formular230Banner.jsx";
import TopografBanner from "../components/shared/TopografBanner.jsx";

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";

  return (
    <LightboxProvider>
      <ScrollManager />
      <div className="min-h-screen flex flex-col bg-paper text-ink">
        {normalizedPath === "/" && <MstBanner />}
        {(normalizedPath === "/asociatie" || normalizedPath === "/bursele-specialistilor") && (
          <Formular230Banner />
        )}
        {(normalizedPath === "/" || normalizedPath === "/asociatie") && <TopografBanner />}
        <Navbar />
        <main className="flex-1 min-h-[100dvh]">{children}</main>
        <Footer />
      </div>
    </LightboxProvider>
  );
}
