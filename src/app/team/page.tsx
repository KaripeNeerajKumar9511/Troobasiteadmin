"use client";

import { AdminShell } from "@/components/AdminShell";
import { ImageField } from "@/components/ImageField";
import { ImagePreview } from "@/components/ImagePreview";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Member = {
  id?: number;
  name: string;
  role: string;
  photo_url: string;
  alt: string;
  sort_order: number;
  is_active: boolean;
};

const empty: Member = {
  name: "",
  role: "",
  photo_url: "",
  alt: "",
  sort_order: 0,
  is_active: true,
};

export default function TeamPage() {
  const [rows, setRows] = useState<Member[]>([]);
  const [edit, setEdit] = useState<Member>(empty);
  const [msg, setMsg] = useState("");

  const load = () => api<Member[]>("/api/admin/team/").then(setRows);

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (edit.id) {
      await api(`/api/admin/team/${edit.id}/`, {
        method: "PUT",
        body: JSON.stringify(edit),
      });
    } else {
      await api("/api/admin/team/", { method: "POST", body: JSON.stringify(edit) });
    }
    setEdit(empty);
    setMsg("Saved");
    load();
  };

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Team</h1>
          <p className="muted">People shown on the About page. Click a card to edit.</p>
        </div>
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      <article className="panel" style={{ marginBottom: 16, maxWidth: 560 }}>
        <p className="panel__title">{edit.id ? "Edit member" : "Add member"}</p>
        <div className="field"><label>Name</label><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></div>
        <div className="field"><label>Role</label><input value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })} /></div>
        <div className="field"><label>Photo</label>
          <ImageField
            value={edit.photo_url}
            alt={edit.alt}
            onChange={(photo_url) => setEdit({ ...edit, photo_url })}
            onAltChange={(alt) => setEdit({ ...edit, alt })}
          />
        </div>
        <div className="field"><label>Order</label><input type="number" value={edit.sort_order} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })} /></div>
        <div className="toolbar">
          <button className="btn" type="button" onClick={save}>{edit.id ? "Update" : "Add"} member</button>
          {edit.id ? (
            <button className="btn secondary" type="button" onClick={() => setEdit(empty)}>Cancel</button>
          ) : null}
        </div>
      </article>
      <div className="cards-grid cards-grid--3">
        {rows.map((r) => (
          <article className="panel tile" key={r.id}>
            <ImagePreview src={r.photo_url} alt={r.alt || r.name} />
            <h3>{r.name}</h3>
            <p className="muted">{r.role}</p>
            <div className="toolbar">
              <button className="btn secondary" type="button" onClick={() => setEdit(r)}>Edit</button>
              <button
                className="btn danger"
                type="button"
                onClick={async () => {
                  await api(`/api/admin/team/${r.id}/`, { method: "DELETE" });
                  load();
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
