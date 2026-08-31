"use client";

import { ImageField } from "@/components/ImageField";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Member = {
  id: number;
  name: string;
  role: string;
  photo_url: string;
  alt: string;
  sort_order: number;
  is_active: boolean;
};

type Fact = { dt: string; dd: string };

type Case = {
  id: number;
  slug: string;
  title: string;
  badge: string;
  status: string;
  metric: string;
  caption: string;
  image_url: string;
  image_alt: string;
  facts: Fact[];
  body_html: string;
  sort_order: number;
  is_active: boolean;
};

type Solution = {
  id: number;
  title: string;
  body: string;
  tagline: string;
  icon_html: string;
  figure_html: string;
  sort_order: number;
  is_active: boolean;
};

export function PageCollections({ slug }: { slug: string }) {
  if (slug === "about") return <TeamBlocks />;
  if (slug === "proof") return <CaseBlocks />;
  if (slug === "solutions") return <SolutionBlocks />;
  return null;
}

function TeamBlocks() {
  const [rows, setRows] = useState<Member[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => api<Member[]>("/api/admin/team/").then(setRows);
  useEffect(() => {
    load();
  }, []);

  const save = async (row: Member) => {
    await api(`/api/admin/team/${row.id}/`, { method: "PUT", body: JSON.stringify(row) });
    setMsg("Team saved — this updates the About page");
    load();
  };

  if (!rows.length) return null;
  return (
    <>
      <p className="section-label">Team photos on this page</p>
      {msg ? <p className="flash">{msg}</p> : null}
      <div className="cards-grid">
        {rows.map((r, i) => (
          <article className="panel" key={r.id}>
            <p className="panel__title">{r.name || `Person ${i + 1}`}</p>
            <ImageField
              value={r.photo_url}
              alt={r.alt}
              onChange={(photo_url) => {
                const next = { ...r, photo_url };
                setRows((prev) => prev.map((x) => (x.id === r.id ? next : x)));
              }}
              onAltChange={(alt) => {
                const next = { ...r, alt };
                setRows((prev) => prev.map((x) => (x.id === r.id ? next : x)));
              }}
            />
            <div className="field">
              <label>Name</label>
              <input
                value={r.name}
                onChange={(e) =>
                  setRows((prev) => prev.map((x) => (x.id === r.id ? { ...r, name: e.target.value } : x)))
                }
              />
            </div>
            <div className="field">
              <label>Role</label>
              <input
                value={r.role}
                onChange={(e) =>
                  setRows((prev) => prev.map((x) => (x.id === r.id ? { ...r, role: e.target.value } : x)))
                }
              />
            </div>
            <button className="btn" type="button" onClick={() => save(rows.find((x) => x.id === r.id) || r)}>
              Save person
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

function CaseBlocks() {
  const [rows, setRows] = useState<Case[]>([]);
  const [msg, setMsg] = useState("");
  const load = () =>
    api<Case[]>("/api/admin/case-studies/").then((data) =>
      setRows(data.map((c) => ({ ...c, facts: Array.isArray(c.facts) ? c.facts : [] }))),
    );
  useEffect(() => {
    load();
  }, []);

  const save = async (row: Case) => {
    await api(`/api/admin/case-studies/${row.id}/`, { method: "PUT", body: JSON.stringify(row) });
    setMsg("Case study saved — this updates the Proof page");
    load();
  };

  const patch = (id: number, next: Case) =>
    setRows((prev) => prev.map((x) => (x.id === id ? next : x)));

  if (!rows.length) return null;
  return (
    <>
      <p className="section-label">Case studies on this page</p>
      {msg ? <p className="flash">{msg}</p> : null}
      <div className="cards-grid">
        {rows.map((r) => (
          <article className="panel" key={r.id}>
            <p className="panel__title">{r.badge || "Case"}</p>
            <ImageField
              value={r.image_url}
              alt={r.image_alt}
              onChange={(image_url) => patch(r.id, { ...r, image_url })}
              onAltChange={(image_alt) => patch(r.id, { ...r, image_alt })}
            />
            <div className="field">
              <label>Title</label>
              <input value={r.title} onChange={(e) => patch(r.id, { ...r, title: e.target.value })} />
            </div>
            <div className="field">
              <label>Status</label>
              <input value={r.status} onChange={(e) => patch(r.id, { ...r, status: e.target.value })} />
            </div>
            <div className="field">
              <label>Result</label>
              <input value={r.metric} onChange={(e) => patch(r.id, { ...r, metric: e.target.value })} />
            </div>
            <div className="field">
              <label>Caption</label>
              <textarea value={r.caption} onChange={(e) => patch(r.id, { ...r, caption: e.target.value })} />
            </div>
            {r.facts.map((f, i) => (
              <div className="field" key={i}>
                <label>{f.dt || `Fact ${i + 1}`}</label>
                <textarea
                  value={f.dd}
                  onChange={(e) => {
                    const facts = [...r.facts];
                    facts[i] = { ...f, dd: e.target.value };
                    patch(r.id, { ...r, facts });
                  }}
                />
              </div>
            ))}
            <button className="btn" type="button" onClick={() => save(rows.find((x) => x.id === r.id) || r)}>
              Save case
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

function SolutionBlocks() {
  const [rows, setRows] = useState<Solution[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => api<Solution[]>("/api/admin/solutions/").then(setRows);
  useEffect(() => {
    load();
  }, []);

  const save = async (row: Solution) => {
    await api(`/api/admin/solutions/${row.id}/`, { method: "PUT", body: JSON.stringify(row) });
    setMsg("Solution saved — this updates the Solutions page");
    load();
  };

  if (!rows.length) return null;
  return (
    <>
      <p className="section-label">Solution cards on this page</p>
      {msg ? <p className="flash">{msg}</p> : null}
      <div className="cards-grid">
        {rows.map((r, i) => (
          <article className="panel" key={r.id}>
            <p className="panel__title">Card {String(i + 1).padStart(2, "0")}</p>
            <div className="field">
              <label>Title</label>
              <input
                value={r.title}
                onChange={(e) =>
                  setRows((prev) => prev.map((x) => (x.id === r.id ? { ...r, title: e.target.value } : x)))
                }
              />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                value={r.body}
                onChange={(e) =>
                  setRows((prev) => prev.map((x) => (x.id === r.id ? { ...r, body: e.target.value } : x)))
                }
              />
            </div>
            <div className="field">
              <label>Tagline</label>
              <input
                value={r.tagline}
                onChange={(e) =>
                  setRows((prev) => prev.map((x) => (x.id === r.id ? { ...r, tagline: e.target.value } : x)))
                }
              />
            </div>
            <button className="btn" type="button" onClick={() => save(rows.find((x) => x.id === r.id) || r)}>
              Save card
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
