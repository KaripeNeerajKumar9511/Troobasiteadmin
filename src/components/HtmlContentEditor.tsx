"use client";

import { applySnippets, extractSnippets, type Snippet } from "@/lib/htmlSnippets";
import { ImageField } from "@/components/ImageField";
import { useState } from "react";

export function HtmlContentEditor({
  html,
  onChange,
}: {
  html: string;
  onChange: (html: string) => void;
}) {
  const [base] = useState(html);
  const [snippets, setSnippets] = useState<Snippet[]>(() => extractSnippets(html));

  const commit = (next: Snippet[]) => {
    setSnippets(next);
    onChange(applySnippets(base, next));
  };

  if (!snippets.length) {
    return <p className="muted">No editable headings, images, or buttons found on this page.</p>;
  }

  return (
    <div className="cards-grid">
      {snippets.map((s, i) => (
        <article className="panel" key={s.id}>
          <p className="panel__title">{s.label}</p>
          {s.kind === "text" ? (
            <div className="field">
              {s.text.length > 80 ? (
                <textarea
                  value={s.text}
                  onChange={(e) => {
                    const next = [...snippets];
                    next[i] = { ...s, text: e.target.value };
                    commit(next);
                  }}
                />
              ) : (
                <input
                  value={s.text}
                  onChange={(e) => {
                    const next = [...snippets];
                    next[i] = { ...s, text: e.target.value };
                    commit(next);
                  }}
                />
              )}
            </div>
          ) : null}
          {s.kind === "image" ? (
            <ImageField
              value={s.src}
              alt={s.alt}
              onChange={(src) => {
                const next = [...snippets];
                next[i] = { ...s, src };
                commit(next);
              }}
              onAltChange={(alt) => {
                const next = [...snippets];
                next[i] = { ...s, alt };
                commit(next);
              }}
            />
          ) : null}
          {s.kind === "button" ? (
            <>
              <div className="field">
                <label>Button text</label>
                <input
                  value={s.text}
                  onChange={(e) => {
                    const next = [...snippets];
                    next[i] = { ...s, text: e.target.value };
                    commit(next);
                  }}
                />
              </div>
              <div className="field">
                <label>Goes to</label>
                <input
                  value={s.href}
                  onChange={(e) => {
                    const next = [...snippets];
                    next[i] = { ...s, href: e.target.value };
                    commit(next);
                  }}
                />
              </div>
            </>
          ) : null}
        </article>
      ))}
    </div>
  );
}
