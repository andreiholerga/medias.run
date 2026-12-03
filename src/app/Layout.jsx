import { useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import ScrollManager from "../components/layout/ScrollManager.jsx";
import { LightboxProvider } from "../components/shared/Lightbox.jsx";
import MstBanner from "../components/shared/MstBanner.jsx";

export default function Layout({ children }) {
  const { pathname } = useLocation();

  return (
    <LightboxProvider>
      <ScrollManager />
      <div className="min-h-screen flex flex-col bg-paper text-ink">
        {pathname === "/" && <MstBanner />}
        <Navbar />
        <main className="flex-1 min-h-[100dvh]">{children}</main>
        <Footer />
      </div>
    </LightboxProvider>
  );
}
