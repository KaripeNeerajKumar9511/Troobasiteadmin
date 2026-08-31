"use client";

import { AdminShell } from "@/components/AdminShell";
import { ImageField } from "@/components/ImageField";
import { ImagePreview } from "@/components/ImagePreview";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Fact = { dt: string; dd: string };

type Case = {
  id?: number;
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

const empty: Case = {
  slug: "",
  title: "",
  badge: "",
  status: "",
  metric: "",
  caption: "",
  image_url: "",
  image_alt: "",
  facts: [],
  body_html: "",
  sort_order: 0,
  is_active: true,
};

export default function CaseStudiesPage() {
  const [rows, setRows] = useState<Case[]>([]);
  const [edit, setEdit] = useState<Case>(empty);
  const [msg, setMsg] = useState("");

  const load = () => api<Case[]>("/api/admin/case-studies/").then(setRows);
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (edit.id) {
      await api(`/api/admin/case-studies/${edit.id}/`, {
        method: "PUT",
        body: JSON.stringify(edit),
      });
    } else {
      await api("/api/admin/case-studies/", { method: "POST", body: JSON.stringify(edit) });
    }
    setEdit(empty);
    setMsg("Saved");
    load();
  };

  const facts = Array.isArray(edit.facts) ? edit.facts : [];

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Case studies</h1>
          <p className="muted">Stories on the Proof page. Click a card to edit.</p>
        </div>
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      <div className="cards-grid">
        <article className="panel">
          <p className="panel__title">{edit.id ? "Edit case" : "Add case"}</p>
          <div className="field">
            <label>Title</label>
            <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value, slug: edit.slug || e.target.value.toLowerCase().replace(/\s+/g, "-") })} />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Badge</label>
              <input value={edit.badge} onChange={(e) => setEdit({ ...edit, badge: e.target.value })} />
            </div>
            <div className="field">
              <label>Status</label>
              <input value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label>Result / metric</label>
            <input value={edit.metric} onChange={(e) => setEdit({ ...edit, metric: e.target.value })} />
          </div>
          <div className="field">
            <label>Caption</label>
            <textarea value={edit.caption} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} />
          </div>
          <div className="field">
            <label>Photo</label>
            <ImageField
              value={edit.image_url}
              alt={edit.image_alt}
              onChange={(image_url) => setEdit({ ...edit, image_url })}
              onAltChange={(image_alt) => setEdit({ ...edit, image_alt })}
            />
          </div>
          <p className="section-label">Facts</p>
          <div className="cards-grid">
            {facts.map((f, i) => (
              <article className="panel" key={i}>
                <div className="list-card__head">
                  <p className="panel__title">Fact {i + 1}</p>
                  <button
                    className="btn danger"
                    type="button"
                    onClick={() =>
                      setEdit({ ...edit, facts: facts.filter((_, j) => j !== i) })
                    }
                  >
                    Remove
                  </button>
                </div>
                <div className="field">
                  <label>Heading</label>
                  <input
                    value={f.dt}
                    onChange={(e) => {
                      const next = [...facts];
                      next[i] = { ...f, dt: e.target.value };
                      setEdit({ ...edit, facts: next });
                    }}
                  />
                </div>
                <div className="field">
                  <label>Text</label>
                  <textarea
                    value={f.dd}
                    onChange={(e) => {
                      const next = [...facts];
                      next[i] = { ...f, dd: e.target.value };
                      setEdit({ ...edit, facts: next });
                    }}
                  />
                </div>
              </article>
            ))}
          </div>
          <button
            className="btn secondary"
            type="button"
            onClick={() => setEdit({ ...edit, facts: [...facts, { dt: "", dd: "" }] })}
          >
            Add fact
          </button>
          <div className="field" style={{ marginTop: 16 }}>
            <label>Extra notes</label>
            <textarea
              value={edit.body_html.replace(/<[^>]+>/g, "")}
              onChange={(e) => setEdit({ ...edit, body_html: e.target.value })}
            />
          </div>
          <div className="toolbar">
            <button className="btn" type="button" onClick={save}>
              {edit.id ? "Update" : "Add"} case
            </button>
            {edit.id ? (
              <button className="btn secondary" type="button" onClick={() => setEdit(empty)}>
                Cancel
              </button>
            ) : null}
          </div>
        </article>
        <div className="stack">
          {rows.map((r) => (
            <article className="panel" key={r.id}>
              <ImagePreview src={r.image_url} alt={r.image_alt || r.title} />
              <p className="panel__title">{r.badge} · {r.status}</p>
              <h3>{r.title}</h3>
              <p className="muted">{r.metric || r.caption}</p>
              <div className="toolbar">
                <button className="btn secondary" type="button" onClick={() => setEdit({ ...r, facts: Array.isArray(r.facts) ? r.facts : [] })}>
                  Edit
                </button>
                <button
                  className="btn danger"
                  type="button"
                  onClick={async () => {
                    await api(`/api/admin/case-studies/${r.id}/`, { method: "DELETE" });
                    load();
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
