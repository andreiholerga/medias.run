import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import ScrollManager from "../components/layout/ScrollManager.jsx";
import { LightboxProvider } from "../components/shared/Lightbox.jsx";

export default function Layout({ children }) {
  return (
    <LightboxProvider>
      <ScrollManager />
      <div className="min-h-screen flex flex-col bg-paper text-ink">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </LightboxProvider>
  );
}
