import { useEffect } from "react";

const DEFAULT_DESCRIPTION =
  "O comunitate unită de pasiune, energie și dorința de a fi mai buni în fiecare zi. Alergări în grup, trasee și evenimente caritabile în Mediaș.";

export default function usePageMeta({ title, description = DEFAULT_DESCRIPTION, noindex = false } = {}) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    let descEl = document.querySelector('meta[name="description"]');
    if (!descEl) {
      descEl = document.createElement("meta");
      descEl.name = "description";
      document.head.appendChild(descEl);
    }
    const prevDesc = descEl.getAttribute("content") || DEFAULT_DESCRIPTION;
    if (description) {
      descEl.setAttribute("content", description);
    }

    let robotsEl = null;
    if (noindex) {
      robotsEl = document.createElement("meta");
      robotsEl.name = "robots";
      robotsEl.content = "noindex";
      document.head.appendChild(robotsEl);
    }

    return () => {
      descEl.setAttribute("content", prevDesc);
      if (robotsEl) robotsEl.remove();
    };
  }, [title, description, noindex]);
}
