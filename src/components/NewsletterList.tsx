"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Row = {
  id: number;
  name: string;
  email: string;
  status: string;
  subscribed_at: string;
  unsubscribed_at: string | null;
};

export function NewsletterList({
  title,
  status,
}: {
  title: string;
  status: "subscribed" | "unsubscribed";
}) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");

  const load = (query = q) => {
    const params = new URLSearchParams({ status });
    if (query) params.set("q", query);
    api<Row[]>(`/api/admin/newsletters/subscribers/?${params.toString()}`)
      .then(setRows)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const when = (row: Row) =>
    status === "unsubscribed" ? row.unsubscribed_at || row.subscribed_at : row.subscribed_at;

  return (
    <AdminShell>
      <h1>{title}</h1>
      <p className="muted">
        {status === "subscribed"
          ? "People who subscribed to Trooba Flow Insights."
          : "People who unsubscribed from Trooba Flow Insights."}
      </p>
      <div className="toolbar">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or email"
          style={{ minWidth: 260, padding: 8, borderRadius: 8, border: "1px solid var(--line)" }}
        />
        <button className="btn" type="button" onClick={() => load(q)}>
          Search
        </button>
      </div>
      {error ? <p className="flash err">{error}</p> : null}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>{status === "unsubscribed" ? "Unsubscribed" : "Subscribed"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.email}</td>
              <td>{when(r) ? new Date(when(r) as string).toLocaleString() : "—"}</td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={3} className="muted">
                None yet
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </AdminShell>
  );
}
