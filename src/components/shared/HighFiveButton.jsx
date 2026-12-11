import { useEffect, useState } from "react";
import { trackAction } from "../../utils/trackEvent.js";

export default function HighFiveButton() {
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("hasHighFived") === "true") setClicked(true);
    } catch {}
  }, []);

  function handleClick() {
    if (clicked) return;
    setClicked(true);
    trackAction("high_five", "/");
    try {
      localStorage.setItem("hasHighFived", "true");
    } catch {}
  }

  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <h2 className="font-display text-3xl md:text-4xl font-black uppercase">Bate palma!</h2>
      <button
        type="button"
        onClick={handleClick}
        disabled={clicked}
        aria-label="Bate palma"
        className="rounded-full transition-transform hover:scale-105 active:scale-95 disabled:hover:scale-100"
      >
        <img
          src={clicked ? "/images/thumbsup.webp" : "/images/highfive.webp"}
          alt={clicked ? "Thumbs up" : "High five"}
          width={144}
          height={144}
          loading="lazy"
          decoding="async"
          className="w-28 md:w-36 h-28 md:h-36 object-contain"
        />
      </button>
      <p
        className={`font-body font-semibold text-sm text-center text-ink/75 transition-opacity duration-500 ${
          clicked ? "opacity-100" : "opacity-0"
        }`}
      >
        Te așteptăm la alergările de grup ca să batem palma fizic!
      </p>
    </div>
  );
}
