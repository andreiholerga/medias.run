import { useRef, useState } from "react";
import {
  Bold,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  Loader2,
  PenLine,
  Quote,
} from "lucide-react";
import api from "../../services/api.js";
import { compressImageFile } from "./imageCompress.js";
import MarkdownContent from "../../components/shared/MarkdownContent.jsx";

export default function RichMarkdownEditor({
  label,
  value,
  onChange,
  placeholder = "Scrie conținutul aici...",
  rows = 10,
  allowImages = true,
}) {
  const [tab, setTab] = useState("write"); // write | preview
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const areaRef = useRef(null);
  const fileInputRef = useRef(null);

  function insertAtCursor(snippet) {
    const el = areaRef.current;
    const start = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const prefix = before && !before.endsWith("\n") ? "\n\n" : "";
    const suffix = after && !after.startsWith("\n") ? "\n\n" : "\n";
    const inserted = `${prefix}${snippet}${suffix}`;
    onChange(before + inserted + after);

    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = before.length + inserted.length;
      el.setSelectionRange(pos, pos);
    });
  }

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

  async function uploadAndInsertImage(rawFile) {
    if (!rawFile || !rawFile.type.startsWith("image/")) return;
    setUploadingImg(true);
    setUploadErr("");
    try {
      const file = await compressImageFile(rawFile);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "image");
      const res = await api.post("/api/admin/upload", fd);
      const alt = rawFile.name
        ? rawFile.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim()
        : "Imagine";
      insertAtCursor(`![${alt || "Imagine"}](${res.url})`);
    } catch (err) {
      setUploadErr(err?.message || "Nu am putut încărca imaginea.");
    } finally {
      setUploadingImg(false);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) uploadAndInsertImage(file);
  }

  function handlePaste(e) {
    if (!allowImages) return;
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((i) => i.type.startsWith("image/"));
    if (imgItem) {
      e.preventDefault();
      const file = imgItem.getAsFile();
      if (file) uploadAndInsertImage(file);
    }
  }

  function handleDrop(e) {
    if (!allowImages) return;
    const file = Array.from(e.dataTransfer?.files || []).find((f) => f.type.startsWith("image/"));
    if (file) {
      e.preventDefault();
      uploadAndInsertImage(file);
    }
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
    <div className="min-w-0">
      {label && (
        <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
          {label}
        </label>
      )}
      <div className="border border-ink/20 bg-white overflow-hidden">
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

            {allowImages && (
              <>
                <span className="w-px h-5 bg-ink/15 mx-1" aria-hidden="true" />
                <button
                  type="button"
                  title="Inserează imagine la cursor"
                  disabled={tab !== "write" || uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-display font-bold uppercase tracking-wide text-trail hover:bg-trail hover:text-paper disabled:opacity-40 transition-colors"
                >
                  {uploadingImg ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ImagePlus className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">
                    {uploadingImg ? "Se încarcă…" : "Adaugă imagine"}
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/webp,image/jpeg,image/png,image/avif"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </>
            )}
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

        {uploadErr && (
          <div className="px-4 py-2 bg-trail/10 border-b border-trail/30 text-xs text-trail-dark">
            {uploadErr}
          </div>
        )}

        {tab === "write" ? (
          <textarea
            ref={areaRef}
            rows={rows}
            wrap="soft"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onPaste={handlePaste}
            onDrop={handleDrop}
            placeholder={placeholder}
            className="block w-full max-w-full p-4 text-sm text-ink font-body leading-relaxed outline-none resize-y whitespace-pre-wrap break-words [overflow-wrap:anywhere]"
          />
        ) : (
          <div className="p-5 min-h-[220px] min-w-0 overflow-hidden">
            {value?.trim() ? (
              <MarkdownContent content={value} />
            ) : (
              <p className="text-sm text-mist italic">Nimic de previzualizat încă.</p>
            )}
          </div>
        )}

        {allowImages && tab === "write" && (
          <div className="px-4 py-1.5 bg-paper/40 border-t border-ink/10 text-[11px] text-ink/50">
            Sfat: poți insera poze oriunde în text cu butonul <strong>Adaugă imagine</strong>, prin drag &amp; drop sau direct cu Paste (Ctrl/Cmd+V).
          </div>
        )}
      </div>
    </div>
  );
}
