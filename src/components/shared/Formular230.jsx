import { useEffect, useRef } from "react";
import { trackAction } from "../../utils/trackEvent.js";

const SCRIPT_SRC = "https://formular230.ro/share/aa0c73e42b3";

function ensureFormularScript() {
  let script = document.querySelector(`script[src="${SCRIPT_SRC}"]`);
  if (!script) {
    script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    document.head.appendChild(script);
  } else if (window.f230ro && typeof window.f230ro.initAll === "function") {
    window.f230ro.initAll();
  }
}

export function Formular230({
  children = "Redirecționează 3,5%",
  className = "",
}) {
  const btnRef = useRef(null);

  // Încarcă scriptul extern abia când butonul intră aproape de viewport (nu blochează încărcarea inițială)
  useEffect(() => {
    const el = btnRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      ensureFormularScript();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          ensureFormularScript();
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => trackAction("formular_230")}
      onPointerEnter={ensureFormularScript}
      onFocus={ensureFormularScript}
      className={`f230ro-lansare ${className}`}
    >
      {children}
    </button>
  );
}

export default Formular230;
