"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import Link from "next/link";
import { useEffect, useState } from "react";

type Row = {
  id: number;
  name: string;
  email: string;
  company: string;
  created_at: string;
};

export function SubmissionList({
  title,
  path,
  baseHref,
}: {
  title: string;
  path: string;
  baseHref: string;
}) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");

  const load = (query = q) => {
    const suffix = query ? `?q=${encodeURIComponent(query)}` : "";
    api<Row[]>(`${path}${suffix}`)
      .then(setRows)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return (
    <AdminShell>
      <h1>{title}</h1>
      <div className="toolbar">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, company"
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
            <th>Company</th>
            <th>When</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.email}</td>
              <td>{r.company}</td>
              <td>{new Date(r.created_at).toLocaleString()}</td>
              <td><Link href={`${baseHref}/${r.id}`}>View</Link></td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr><td colSpan={5} className="muted">No submissions yet</td></tr>
          ) : null}
        </tbody>
      </table>
    </AdminShell>
  );
}
