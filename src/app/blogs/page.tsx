"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import Link from "next/link";
import { useEffect, useState } from "react";

type BlogRow = {
  id: number;
  slug: string;
  title: string;
  dek: string;
  category: string;
  published_at: string | null;
  is_published: boolean;
  updated_at: string;
};

export default function BlogsIndex() {
  const [rows, setRows] = useState<BlogRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<BlogRow[]>("/api/admin/blogs/")
      .then(setRows)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Blog</h1>
          <p className="muted">
            Write, edit, and publish articles on the live site. New posts appear on /blog and the homepage.
          </p>
        </div>
        <Link className="btn" href="/blogs/new">
          New article
        </Link>
      </div>
      {error ? <p className="flash err">{error}</p> : null}
      <div className="cards-grid cards-grid--3">
        {rows.map((row) => (
          <Link className="panel tile" key={row.id} href={`/blogs/${row.id}`}>
            <p className="panel__title">
              {row.is_published ? "Published" : "Draft"} · {row.category || "Insights"}
            </p>
            <h3>{row.title}</h3>
            <span className="muted tile__dek">{row.dek || `/${row.slug}`}</span>
            <span className="tile__path">/blog/{row.slug}</span>
          </Link>
        ))}
      </div>
      {rows.length === 0 && !error ? (
        <article className="panel" style={{ marginTop: 16, maxWidth: 520 }}>
          <p className="panel__title">No articles yet</p>
          <p className="muted">Create the first one. Title, search listing, and the article body are all on the next screen.</p>
          <div className="toolbar">
            <Link className="btn" href="/blogs/new">
              New article
            </Link>
          </div>
        </article>
      ) : null}
    </AdminShell>
  );
}
