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
      className={`prose prose-neutral max-w-none min-w-0 break-words [overflow-wrap:anywhere]
        prose-headings:font-display prose-headings:uppercase prose-headings:tracking-tight prose-headings:text-ink prose-headings:break-words
        prose-p:break-words prose-li:break-words
        prose-a:text-trail prose-a:font-semibold prose-a:no-underline hover:prose-a:underline prose-a:break-all
        prose-strong:text-ink prose-blockquote:border-l-trail prose-blockquote:text-ink/75
        prose-pre:whitespace-pre-wrap prose-pre:break-words prose-pre:overflow-x-auto
        prose-code:break-words
        prose-img:mx-auto prose-img:max-h-[560px] prose-img:w-auto prose-img:max-w-full prose-img:border prose-img:border-ink/10 prose-img:my-6 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
