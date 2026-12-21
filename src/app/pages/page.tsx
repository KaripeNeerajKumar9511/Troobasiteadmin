"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import Link from "next/link";
import { useEffect, useState } from "react";

type PageRow = { slug: string; title: string; updated_at: string };

function pagePath(slug: string): string {
  if (slug === "home") return "/";
  if (slug === "founder") return "/about/founder";
  if (slug === "newsletter") return "/";
  return `/${slug}`;
}

const HINT: Record<string, string> = {
  home: "Homepage hero, sections, and the insights block",
  blog: "Blog listing heading, intro, and search listing",
  newsletter: "Homepage newsletter bar — words, buttons, and tips",
  unsubscribe: "Unsubscribe page messages",
  "how-it-works": "How it works page",
  proof: "Proof page intro — case stories are under Case studies",
  about: "About page — photos are under Team",
  founder: "About the founder page — story, photos, and buttons",
  solutions: "Solutions intro — cards are under Solutions",
  "ai-capabilities": "AI Capabilities page",
  contact: "Contact page words and form labels",
  "flow-analysis": "Flow analysis page words and form labels",
  privacy: "Privacy notice",
  terms: "Terms of use",
};

export default function PagesIndex() {
  const [rows, setRows] = useState<PageRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<PageRow[]>("/api/admin/pages/").then(setRows).catch((e) => setError(e.message));
  }, []);

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Pages</h1>
          <p className="muted">Pick a page, change the words or photos, then save. Team, case studies, and solution cards have their own menus.</p>
        </div>
      </div>
      {error ? <p className="flash err">{error}</p> : null}
      <div className="cards-grid cards-grid--3">
        {rows.map((r) => (
          <Link className="panel tile" key={r.slug} href={`/pages/${r.slug}`}>
            <p className="panel__title">{r.slug === "home" ? "Home" : r.title}</p>
            <h3>{r.title}</h3>
            <span className="muted">{HINT[r.slug] || `/${r.slug}`}</span>
            <span className="tile__path">{pagePath(r.slug)}</span>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
