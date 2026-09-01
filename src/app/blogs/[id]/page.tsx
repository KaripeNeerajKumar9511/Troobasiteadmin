"use client";

import { AdminShell } from "@/components/AdminShell";
import { BlogBodyEditor } from "@/components/BlogBodyEditor";
import { ImageField } from "@/components/ImageField";
import { api } from "@/lib/api";
import { SITE } from "@/lib/preview";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type BlogDoc = {
  id?: number;
  slug: string;
  title: string;
  dek: string;
  category: string;
  author: string;
  published_at: string;
  read_time: string;
  cover_url: string;
  cover_alt: string;
  body_html: string;
  seo: Record<string, string>;
  is_published: boolean;
  sort_order: number;
};

const empty = (): BlogDoc => ({
  slug: "",
  title: "",
  dek: "",
  category: "Manufacturing insights",
  author: "Trooba Team",
  published_at: new Date().toISOString().slice(0, 10),
  read_time: "8 min read",
  cover_url: "",
  cover_alt: "",
  body_html: "<p></p>",
  seo: {
    title: "",
    description: "",
    keywords: "",
    canonical: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  is_published: true,
  sort_order: 0,
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export default function BlogEditorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = id === "new";
  const [doc, setDoc] = useState<BlogDoc | null>(isNew ? empty() : null);
  const [slugLocked, setSlugLocked] = useState(!isNew);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isNew) return;
    api<BlogDoc>(`/api/admin/blogs/${id}/`)
      .then((data) =>
        setDoc({
          ...empty(),
          ...data,
          title: data.title || "",
          dek: data.dek || "",
          slug: data.slug || "",
          cover_url: data.cover_url || "",
          cover_alt: data.cover_alt || "",
          body_html: data.body_html || "<p></p>",
          published_at: (data.published_at || "").slice(0, 10) || empty().published_at,
          seo: { ...empty().seo, ...(data.seo || {}) },
        }),
      )
      .catch((e) => setError(e.message));
  }, [id, isNew]);

  const save = async () => {
    if (!doc) return;
    if (!doc.title.trim()) {
      setError("Add a title first.");
      return;
    }
    const payload = {
      slug: doc.slug || slugify(doc.title),
      title: doc.title,
      dek: doc.dek,
      category: doc.category,
      author: doc.author,
      published_at: doc.published_at || null,
      read_time: doc.read_time,
      cover_url: doc.cover_url || "",
      cover_alt: doc.cover_alt || "",
      body_html: doc.body_html || "",
      is_published: doc.is_published,
      sort_order: Number(doc.sort_order) || 0,
      seo: {
        ...doc.seo,
        title: doc.seo.title || `${doc.title} | Trooba Flow`,
        description: doc.seo.description || doc.dek,
        ogTitle: doc.seo.ogTitle || doc.seo.title || doc.title,
        ogDescription: doc.seo.ogDescription || doc.seo.description || doc.dek,
        canonical: doc.seo.canonical || `https://trooba.com/blog/${doc.slug || slugify(doc.title)}`,
        ogUrl: doc.seo.ogUrl || doc.seo.canonical || `https://trooba.com/blog/${doc.slug || slugify(doc.title)}`,
      },
    };
    try {
      if (isNew) {
        const next = await api<BlogDoc>("/api/admin/blogs/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMsg("Published — opening the editor");
        router.replace(`/blogs/${next.id}`);
      } else {
        const next = await api<BlogDoc>(`/api/admin/blogs/${id}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setDoc({
          ...empty(),
          ...next,
          cover_url: next.cover_url || "",
          cover_alt: next.cover_alt || "",
          published_at: (next.published_at || "").slice(0, 10),
          seo: { ...empty().seo, ...(next.seo || {}) },
        });
        setMsg("Saved — the live site will update in a few seconds");
      }
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  };

  const remove = async () => {
    if (isNew || !doc?.id) return;
    if (!window.confirm("Delete this article? This cannot be undone.")) return;
    await api(`/api/admin/blogs/${doc.id}/`, { method: "DELETE" });
    router.replace("/blogs");
  };

  const patchSeo = (key: string, value: string) => {
    if (!doc) return;
    setDoc({ ...doc, seo: { ...doc.seo, [key]: value } });
  };

  return (
    <AdminShell>
      <p>
        <Link href="/blogs">← All articles</Link>
      </p>
      <div className="page-head">
        <div>
          <h1>{isNew ? "New article" : "Edit article"}</h1>
          <p className="muted">
            Title and listing first, then Google / social, then the article. Save when it looks right.
          </p>
        </div>
        {doc ? (
          <div className="toolbar" style={{ margin: 0 }}>
            {doc.slug ? (
              <a className="btn secondary" href={`${SITE.replace(/\/$/, "")}/blog/${doc.slug}`} target="_blank" rel="noreferrer">
                View on site
              </a>
            ) : null}
            <button className="btn" type="button" onClick={save}>
              {isNew ? "Create article" : "Save article"}
            </button>
          </div>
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
              <p className="panel__title">Article</p>
              <div className="field">
                <label>Title</label>
                <input
                  value={doc.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setDoc({
                      ...doc,
                      title,
                      slug: slugLocked ? doc.slug : slugify(title),
                    });
                  }}
                  placeholder="Why most manufacturing lead time is waiting"
                />
              </div>
              <div className="field">
                <label>URL slug</label>
                <input
                  value={doc.slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    setDoc({ ...doc, slug: slugify(e.target.value) });
                  }}
                />
                <span className="muted">trooba.com/blog/{doc.slug || "…"}</span>
              </div>
              <div className="field">
                <label>Short summary (shown on cards)</label>
                <textarea
                  value={doc.dek}
                  onChange={(e) => setDoc({ ...doc, dek: e.target.value })}
                  placeholder="One or two sentences under the title."
                />
              </div>
            </article>
            <article className="panel">
              <p className="panel__title">Listing details</p>
              <div className="grid-2">
                <div className="field">
                  <label>Category</label>
                  <input
                    value={doc.category}
                    onChange={(e) => setDoc({ ...doc, category: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Author</label>
                  <input
                    value={doc.author}
                    onChange={(e) => setDoc({ ...doc, author: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Published date</label>
                  <input
                    type="date"
                    value={doc.published_at}
                    onChange={(e) => setDoc({ ...doc, published_at: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Read time</label>
                  <input
                    value={doc.read_time}
                    onChange={(e) => setDoc({ ...doc, read_time: e.target.value })}
                    placeholder="8 min read"
                  />
                </div>
              </div>
              <label className="check">
                <input
                  type="checkbox"
                  checked={doc.is_published}
                  onChange={(e) => setDoc({ ...doc, is_published: e.target.checked })}
                />{" "}
                Published on the website
              </label>
            </article>
          </div>

          <p className="section-label">Search and social</p>
          <div className="cards-grid">
            <article className="panel">
              <p className="panel__title">Google listing</p>
              <div className="field">
                <label>Meta title</label>
                <input
                  value={doc.seo.title || ""}
                  onChange={(e) => patchSeo("title", e.target.value)}
                  placeholder="High Machine Utilization Increases Lead Time | Trooba Flow"
                />
              </div>
              <div className="field">
                <label>Meta description</label>
                <textarea
                  value={doc.seo.description || ""}
                  onChange={(e) => patchSeo("description", e.target.value)}
                />
              </div>
              <div className="field">
                <label>Meta keywords</label>
                <textarea
                  value={doc.seo.keywords || ""}
                  onChange={(e) => patchSeo("keywords", e.target.value)}
                  placeholder="manufacturing lead time, queue time, MCT"
                />
              </div>
              <div className="field">
                <label>Canonical URL</label>
                <input
                  value={doc.seo.canonical || ""}
                  onChange={(e) => patchSeo("canonical", e.target.value)}
                  placeholder="https://trooba.com/blog/…"
                />
              </div>
            </article>
            <article className="panel">
              <p className="panel__title">Social share</p>
              <div className="field">
                <label>OG title</label>
                <input
                  value={doc.seo.ogTitle || ""}
                  onChange={(e) => patchSeo("ogTitle", e.target.value)}
                />
              </div>
              <div className="field">
                <label>OG description</label>
                <textarea
                  value={doc.seo.ogDescription || ""}
                  onChange={(e) => patchSeo("ogDescription", e.target.value)}
                />
              </div>
              <div className="field">
                <label>OG / cover image</label>
                <ImageField
                  value={doc.cover_url || doc.seo.ogImage || ""}
                  alt={doc.cover_alt}
                  onChange={(cover_url) =>
                    setDoc({
                      ...doc,
                      cover_url,
                      seo: { ...doc.seo, ogImage: cover_url },
                    })
                  }
                  onAltChange={(cover_alt) => setDoc({ ...doc, cover_alt })}
                />
              </div>
            </article>
          </div>

          <p className="section-label">Article body</p>
          <article className="panel">
            <BlogBodyEditor
              key={doc.id || "new"}
              html={doc.body_html}
              onChange={(body_html) => setDoc({ ...doc, body_html })}
            />
          </article>

          <div className="toolbar sticky-save">
            <button className="btn" type="button" onClick={save}>
              {isNew ? "Create article" : "Save article"}
            </button>
            {!isNew ? (
              <button className="btn danger" type="button" onClick={remove}>
                Delete
              </button>
            ) : null}
          </div>
        </>
      )}
    </AdminShell>
  );
}
