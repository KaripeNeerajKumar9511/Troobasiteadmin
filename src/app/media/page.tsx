"use client";

import { AdminShell } from "@/components/AdminShell";
import { ImageField } from "@/components/ImageField";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Asset = { id: number; url: string; alt: string; created_at: string };

export default function MediaPage() {
  const [rows, setRows] = useState<Asset[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api<Asset[]>("/api/admin/media/").then(setRows).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Images</h1>
          <p className="muted">Upload photos here, or use Upload / Replace on a page, team member, or case study.</p>
        </div>
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      {error ? <p className="flash err">{error}</p> : null}
      <article className="panel" style={{ marginBottom: 16, maxWidth: 420 }}>
        <p className="panel__title">Add an image</p>
        <ImageField
          value=""
          onChange={() => {
            setMsg("Uploaded");
            load();
          }}
        />
      </article>
      <div className="cards-grid cards-grid--3">
        {rows.map((r) => (
          <article className="panel media-card" key={r.id}>
            <ImageField
              value={r.url}
              alt={r.alt}
              assetId={r.id}
              onChange={() => load()}
              onReplaced={() => {
                setMsg("Replaced");
                load();
              }}
            />
            <button
              className="btn danger"
              type="button"
              onClick={async () => {
                await api(`/api/admin/media/${r.id}/`, { method: "DELETE" });
                load();
              }}
            >
              Delete
            </button>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
