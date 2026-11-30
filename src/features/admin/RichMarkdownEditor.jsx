import { useRef, useState } from "react";
import { Bold, Eye, Heading2, Heading3, Italic, Link2, List, PenLine, Quote } from "lucide-react";
import MarkdownContent from "../../components/shared/MarkdownContent.jsx";

export default function RichMarkdownEditor({
  label,
  value,
  onChange,
  placeholder = "Scrie conținutul aici...",
  rows = 10,
}) {
  const [tab, setTab] = useState("write"); // write | preview
  const areaRef = useRef(null);

  function applyWrap(before, after = "", defaultText = "text") {
    const el = areaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || defaultText;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function applyLinePrefix(prefix, defaultText = "Element") {
    const el = areaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || defaultText;
    const lines = selected
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");
    const needsNewline = start > 0 && value[start - 1] !== "\n" ? "\n" : "";
    const next = value.slice(0, start) + needsNewline + lines + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => el.focus());
  }

  const tools = [
    { icon: Heading2, title: "Titlu secțiune", action: () => applyLinePrefix("## ", "Titlu secțiune") },
    { icon: Heading3, title: "Subtitlu", action: () => applyLinePrefix("### ", "Subtitlu") },
    { icon: Bold, title: "Îngroșat", action: () => applyWrap("**", "**", "text îngroșat") },
    { icon: Italic, title: "Cursiv", action: () => applyWrap("*", "*", "text cursiv") },
    { icon: List, title: "Listă cu puncte", action: () => applyLinePrefix("- ", "Punct listă") },
    { icon: Quote, title: "Citat", action: () => applyLinePrefix("> ", "Citat") },
    { icon: Link2, title: "Link", action: () => applyWrap("[", "](https://)", "text link") },
  ];

  return (
    <div>
      {label && (
        <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
          {label}
        </label>
      )}
      <div className="border border-ink/20 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-paper/70 border-b border-ink/10">
          <div className="flex flex-wrap items-center gap-1">
            {tools.map(({ icon: Icon, title, action }) => (
              <button
                key={title}
                type="button"
                title={title}
                disabled={tab !== "write"}
                onClick={action}
                className="inline-flex items-center justify-center w-8 h-8 text-ink/75 hover:bg-ink hover:text-paper disabled:opacity-35 transition-colors"
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <div className="flex items-center border border-ink/15 bg-white">
            <button
              type="button"
              onClick={() => setTab("write")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-display font-bold uppercase ${
                tab === "write" ? "bg-ink text-paper" : "text-ink/70 hover:text-ink"
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              Editează
            </button>
            <button
              type="button"
              onClick={() => setTab("preview")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-display font-bold uppercase ${
                tab === "preview" ? "bg-ink text-paper" : "text-ink/70 hover:text-ink"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
          </div>
        </div>

        {tab === "write" ? (
          <textarea
            ref={areaRef}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full p-4 text-sm text-ink font-body leading-relaxed outline-none resize-y"
          />
        ) : (
          <div className="p-5 min-h-[220px]">
            {value?.trim() ? (
              <MarkdownContent content={value} />
            ) : (
              <p className="text-sm text-mist italic">Nimic de previzualizat încă.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
