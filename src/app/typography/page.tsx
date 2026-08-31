"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Ty = {
  googleFontsHref: string;
  fontSans: string;
  fontMono: string;
  fs: Record<string, string>;
  mk: Record<string, string>;
};

export default function TypographyPage() {
  const [ty, setTy] = useState<Ty | null>(null);
  const [rest, setRest] = useState<Record<string, unknown>>({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<Record<string, unknown>>("/api/admin/settings/")
      .then((s) => {
        setRest(s);
        setTy((s.typography as Ty) || null);
      })
      .catch((e) => setError(e.message));
  }, []);

  const save = async () => {
    if (!ty) return;
    try {
      await api("/api/admin/settings/", {
        method: "PUT",
        body: JSON.stringify({ ...rest, typography: ty }),
      });
      setMsg("Saved — public site will pick this up within ~30 seconds");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  };

  const setFs = (key: string, value: string) =>
    setTy((prev) => (prev ? { ...prev, fs: { ...prev.fs, [key]: value } } : prev));
  const setMk = (key: string, value: string) =>
    setTy((prev) => (prev ? { ...prev, mk: { ...prev.mk, [key]: value } } : prev));

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Fonts & sizes</h1>
          <p className="muted">These sizes apply across the public website.</p>
        </div>
        {ty ? (
          <button className="btn" type="button" onClick={save}>
            Save typography
          </button>
        ) : null}
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      {error ? <p className="flash err">{error}</p> : null}
      {!ty ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <div className="cards-grid">
            <article className="panel">
              <p className="panel__title">Google Fonts</p>
              <div className="field">
                <label>Stylesheet URL</label>
                <input
                  value={ty.googleFontsHref}
                  onChange={(e) => setTy({ ...ty, googleFontsHref: e.target.value })}
                />
              </div>
            </article>
            <article className="panel">
              <p className="panel__title">Families</p>
              <div className="field">
                <label>Sans</label>
                <input value={ty.fontSans} onChange={(e) => setTy({ ...ty, fontSans: e.target.value })} />
              </div>
              <div className="field">
                <label>Mono</label>
                <input value={ty.fontMono} onChange={(e) => setTy({ ...ty, fontMono: e.target.value })} />
              </div>
            </article>
          </div>

          <p className="section-label">Headings and body</p>
          <div className="cards-grid">
            {Object.entries(ty.fs || {}).map(([k, v]) => (
              <article className="panel" key={k}>
                <p className="panel__title">{k}</p>
                <input value={v} onChange={(e) => setFs(k, e.target.value)} />
              </article>
            ))}
          </div>

          <p className="section-label">Large marketing text</p>
          <div className="cards-grid">
            {Object.entries(ty.mk || {}).map(([k, v]) => (
              <article className="panel" key={k}>
                <p className="panel__title">{k}</p>
                <input value={v} onChange={(e) => setMk(k, e.target.value)} />
              </article>
            ))}
          </div>
        </>
      )}
    </AdminShell>
  );
}
