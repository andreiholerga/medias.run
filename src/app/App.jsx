import { Suspense, lazy, useEffect } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import Layout from "./Layout.jsx";

import AsociatiePage from "../pages/AsociatiePage.jsx";
import ArticleDetailPage from "../pages/ArticleDetailPage.jsx";

const AlergariPage = lazy(() => import("../pages/AlergariPage.jsx"));
const BurseleSpecialistilorPage = lazy(() => import("../pages/BurseleSpecialistilorPage.jsx"));
const ParteneriatPage = lazy(() => import("../pages/ParteneriatPage.jsx"));
const ArticlesPage = lazy(() => import("../pages/ArticlesPage.jsx"));
const GalleryPage = lazy(() => import("../pages/GalleryPage.jsx"));
const AlbumDetailPage = lazy(() => import("../pages/AlbumDetailPage.jsx"));
const FaqPage = lazy(() => import("../pages/legacy/FaqPage.jsx"));
const PrivacyPolicyPage = lazy(() => import("../pages/legacy/PrivacyPolicyPage.jsx"));
const NotFoundPage = lazy(() => import("../pages/legacy/NotFoundPage.jsx"));
const Autism24hPage = lazy(() => import("../pages/legacy/Autism24hPage.jsx"));
const CoffeeRunPage = lazy(() => import("../pages/legacy/CoffeeRunPage.jsx"));
const CoffeeRun2Page = lazy(() => import("../pages/legacy/CoffeeRun2Page.jsx"));
const CoffeeRunAndWinePage = lazy(() => import("../pages/legacy/CoffeeRunAndWinePage.jsx"));
const MediasSummerTrailsPage = lazy(() => import("../pages/legacy/MediasSummerTrailsPage.jsx"));
const ProvocarePage = lazy(() => import("../pages/legacy/ProvocarePage.jsx"));
const RaceDetailPage = lazy(() => import("../pages/RaceDetailPage.jsx"));
const AdminPage = lazy(() => import("../pages/AdminPage.jsx"));

function PageFallback() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-24 min-h-[100dvh] text-center">
      <p className="font-mono text-xs tracking-[0.2em] uppercase text-mist">Se încarcă…</p>
    </div>
  );
}

function ExternalRedirect({ to }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return (
    <div className="max-w-6xl mx-auto px-6 py-24 min-h-[70vh] text-center">
      <p className="font-mono text-xs tracking-[0.2em] uppercase text-mist mb-3">
        Redirecționare…
      </p>
      <a href={to} className="text-trail underline text-sm">
        {to}
      </a>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<AsociatiePage />} />
          <Route path="/asociatie" element={<Navigate to="/" replace />} />
          <Route path="/alergari" element={<AlergariPage />} />
          <Route path="/trasee" element={<Navigate to="/alergari#trasee" replace />} />
          <Route path="/bursele-specialistilor" element={<BurseleSpecialistilorPage />} />
          <Route path="/parteneriat" element={<ParteneriatPage />} />
          <Route path="/parteneri" element={<Navigate to="/parteneriat" replace />} />
          <Route path="/sponsori" element={<Navigate to="/parteneriat" replace />} />
          <Route path="/articole" element={<ArticlesPage />} />
          <Route path="/articole/:slug" element={<ArticleDetailPage />} />
          <Route path="/galerie" element={<GalleryPage />} />
          <Route path="/galerie/:slug" element={<AlbumDetailPage />} />
          <Route path="/concurs/:slug" element={<RaceDetailPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/autism24h" element={<Autism24hPage />} />
          <Route path="/coffeerun" element={<CoffeeRunPage />} />
          <Route path="/coffeerun2" element={<CoffeeRun2Page />} />
          <Route path="/coffeerunandwine" element={<CoffeeRunAndWinePage />} />
          <Route path="/summertrails" element={<MediasSummerTrailsPage />} />
          <Route path="/mst" element={<Navigate to="/summertrails" replace />} />
          <Route path="/provocare" element={<ProvocarePage />} />
          <Route path="/statistici" element={<Navigate to="/admin?tab=stats" replace />} />
          <Route
            path="/230"
            element={<ExternalRedirect to="https://formular230.ro/asociatia-binderbubi-run-hike" />}
          />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/politica-confidentialitate" element={<PrivacyPolicyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
