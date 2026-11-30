import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { X } from "lucide-react";

const LightboxContext = createContext(null);

export function LightboxProvider({ children }) {
  const [image, setImage] = useState(null);

  const openImage = useCallback((src, caption = "") => {
    setImage({ src, caption });
  }, []);

  const close = useCallback(() => setImage(null), []);

  useEffect(() => {
    if (!image) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [image, close]);

  return (
    <LightboxContext.Provider value={{ openImage }}>
      {children}
      {image && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={image.caption || "Previzualizare imagine"}
          className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-ink/95 px-4 py-10 cursor-zoom-out animate-fadein"
          onClick={close}
        >
          <button
            type="button"
            className="absolute top-5 right-6 inline-flex items-center justify-center w-11 h-11 text-paper hover:text-trail-light transition-colors"
            onClick={close}
            aria-label="Închide"
          >
            <X className="w-7 h-7" />
          </button>
          <img
            src={image.src}
            alt={image.caption}
            className="max-w-[92vw] max-h-[80vh] object-contain border border-paper/20"
            onClick={(e) => e.stopPropagation()}
          />
          {image.caption && (
            <p className="mt-4 text-paper/85 font-body text-sm text-center max-w-xl">
              {image.caption}
            </p>
          )}
        </div>
      )}
    </LightboxContext.Provider>
  );
}

export function useLightbox() {
  const ctx = useContext(LightboxContext);
  if (!ctx) throw new Error("useLightbox must be used within LightboxProvider");
  return ctx;
}
