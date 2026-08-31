"use client";

import { AdminShell } from "@/components/AdminShell";
import { HtmlContentEditor } from "@/components/HtmlContentEditor";
import { ObjectForm } from "@/components/ObjectForm";
import { PageCollections } from "@/components/PageCollections";
import { api } from "@/lib/api";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type PageDoc = {
  slug: string;
  title: string;
  seo: Record<string, string>;
  fields: Record<string, unknown>;
  html_blocks: Record<string, unknown>;
  main_html: string;
  updated_at?: string;
};

export default function PageEditor() {
  const { slug } = useParams<{ slug: string }>();
  const [doc, setDoc] = useState<PageDoc | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<PageDoc>(`/api/admin/pages/${slug}/`)
      .then(setDoc)
      .catch((e) => setError(e.message));
  }, [slug]);

  const save = async () => {
    if (!doc) return;
    try {
      const next = await api<PageDoc>(`/api/admin/pages/${slug}/`, {
        method: "PUT",
        body: JSON.stringify(doc),
      });
      setDoc(next);
      setMsg("Saved — the live site will update in a few seconds");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  };

  const fields = doc?.fields && typeof doc.fields === "object" ? doc.fields : {};
  const hasFields = Object.keys(fields).length > 0;
  const hasHtml = Boolean(doc?.main_html?.trim());

  return (
    <AdminShell>
      <p><Link href="/pages">← All pages</Link></p>
      <div className="page-head">
        <div>
          <h1>Edit {doc?.title || slug}</h1>
          <p className="muted">Change the words people see, then save. Photos use Upload / Replace — you do not type a link.</p>
        </div>
        {doc ? (
          <button className="btn" type="button" onClick={save}>
            Save page
          </button>
        ) : null}
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      {error ? <p className="flash err">{error}</p> : null}
      {!doc ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <div className="cards-grid">
            <article className="panel">
              <p className="panel__title">This page</p>
              <div className="field">
                <label>Page name</label>
                <input value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
              </div>
            </article>
            <article className="panel">
              <p className="panel__title">Search listing</p>
              <div className="field">
                <label>Title in Google</label>
                <input
                  value={doc.seo?.title || ""}
                  onChange={(e) => setDoc({ ...doc, seo: { ...doc.seo, title: e.target.value } })}
                />
              </div>
              <div className="field">
                <label>Short description</label>
                <textarea
                  value={doc.seo?.description || ""}
                  onChange={(e) =>
                    setDoc({ ...doc, seo: { ...doc.seo, description: e.target.value } })
                  }
                />
              </div>
            </article>
          </div>

          {hasFields ? (
            <>
              <p className="section-label">Form and page words</p>
              <ObjectForm
                value={fields}
                onChange={(v) =>
                  setDoc({ ...doc, fields: v as Record<string, unknown> })
                }
              />
            </>
          ) : null}

          <PageCollections slug={doc.slug} />

          {hasHtml ? (
            <>
              <p className="section-label">All other words, photos and buttons</p>
              <HtmlContentEditor
                key={`${doc.slug}-${doc.updated_at || "0"}`}
                html={doc.main_html}
                onChange={(main_html) => setDoc({ ...doc, main_html })}
              />
            </>
          ) : null}

          <button className="btn sticky-save" type="button" onClick={save}>
            Save page
          </button>
        </>
      )}
    </AdminShell>
  );
}
