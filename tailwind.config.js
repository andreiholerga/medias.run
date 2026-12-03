import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#161A17",
          light: "#232823",
        },
        paper: {
          DEFAULT: "#F1EEE6",
          dim: "#E7E2D6",
        },
        trail: {
          DEFAULT: "#C7361F",
          dark: "#9C2A18",
          light: "#E85A3D",
        },
        moss: {
          DEFAULT: "#4B5D45",
          light: "#6E8A63",
        },
        gold: "#D9A441",
        mist: "#6F756B",
      },
      fontFamily: {
        display: ["'Big Shoulders Display'", "'Big Shoulders Fallback'", "sans-serif"],
        body: ["'Inter'", "system-ui", "-apple-system", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "topo-lines":
          "repeating-radial-gradient(circle at 20% 20%, rgba(199,54,31,0.06) 0, rgba(199,54,31,0.06) 1px, transparent 1px, transparent 34px)",
      },
      keyframes: {
        fadein: {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        fadein: "fadein 0.5s cubic-bezier(0.16,1,0.3,1) both",
      },
    },
  },
  plugins: [typography],
};
