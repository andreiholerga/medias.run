import { useMemo } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

marked.setOptions({
  gfm: true,
  breaks: true,
});

export default function MarkdownContent({ content = "", className = "" }) {
  const html = useMemo(() => {
    const raw = marked.parse(String(content || ""));
    return DOMPurify.sanitize(raw, {
      USE_PROFILES: { html: true },
    });
  }, [content]);

  return (
    <div
      className={`prose prose-neutral max-w-none
        prose-headings:font-display prose-headings:uppercase prose-headings:tracking-tight prose-headings:text-ink
        prose-a:text-trail prose-a:font-semibold prose-a:no-underline hover:prose-a:underline
        prose-strong:text-ink prose-blockquote:border-l-trail prose-blockquote:text-ink/75
        prose-img:border prose-img:border-ink/10 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
