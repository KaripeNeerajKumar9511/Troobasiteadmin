"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Card = {
  id?: number;
  title: string;
  body: string;
  tagline: string;
  icon_html: string;
  figure_html: string;
  sort_order: number;
  is_active: boolean;
};

const empty: Card = {
  title: "",
  body: "",
  tagline: "",
  icon_html: "",
  figure_html: "",
  sort_order: 0,
  is_active: true,
};

export default function SolutionsAdminPage() {
  const [rows, setRows] = useState<Card[]>([]);
  const [edit, setEdit] = useState<Card>(empty);
  const [msg, setMsg] = useState("");
  const load = () => api<Card[]>("/api/admin/solutions/").then(setRows);
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (edit.id) {
      await api(`/api/admin/solutions/${edit.id}/`, { method: "PUT", body: JSON.stringify(edit) });
    } else {
      await api("/api/admin/solutions/", { method: "POST", body: JSON.stringify(edit) });
    }
    setEdit(empty);
    setMsg("Saved");
    load();
  };

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Solutions</h1>
          <p className="muted">Cards on the Solutions page. Click a card to edit.</p>
        </div>
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      <div className="cards-grid">
        <article className="panel">
          <p className="panel__title">{edit.id ? "Edit card" : "Add card"}</p>
          <div className="field">
            <label>Title</label>
            <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
          </div>
          <div className="field">
            <label>Tagline</label>
            <input value={edit.tagline} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} />
          </div>
          <div className="field">
            <label>Order</label>
            <input
              type="number"
              value={edit.sort_order}
              onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })}
            />
          </div>
          <div className="toolbar">
            <button className="btn" type="button" onClick={save}>
              {edit.id ? "Update" : "Add"} card
            </button>
            {edit.id ? (
              <button className="btn secondary" type="button" onClick={() => setEdit(empty)}>
                Cancel
              </button>
            ) : null}
          </div>
        </article>
        <div className="cards-grid">
          {rows.map((r) => (
            <article className="panel" key={r.id}>
              <p className="panel__title">Card {String((r.sort_order ?? 0) + 1).padStart(2, "0")}</p>
              <h3>{r.title}</h3>
              <p className="muted">{r.tagline}</p>
              <div className="toolbar">
                <button className="btn secondary" type="button" onClick={() => setEdit(r)}>
                  Edit
                </button>
                <button
                  className="btn danger"
                  type="button"
                  onClick={async () => {
                    await api(`/api/admin/solutions/${r.id}/`, { method: "DELETE" });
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
