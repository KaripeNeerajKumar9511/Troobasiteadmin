"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import Link from "next/link";
import { useEffect, useState } from "react";

type Dash = {
  contacts: number;
  requests: number;
  members: number;
  pages: number;
  media: number;
  recent_contacts: { id: number; name: string; company: string; email: string; created_at: string }[];
  recent_requests: { id: number; name: string; company: string; email: string; created_at: string }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Dash>("/api/admin/dashboard/")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">All members who submitted contact or flow-analysis forms.</p>
        </div>
      </div>
      {error ? <p className="flash err">{error}</p> : null}
      {data ? (
        <>
          <div className="cards">
            <div className="card"><span className="muted">All members</span><strong>{data.members}</strong></div>
            <div className="card"><span className="muted">Contact</span><strong>{data.contacts}</strong></div>
            <div className="card"><span className="muted">Requests</span><strong>{data.requests}</strong></div>
            <div className="card"><span className="muted">Pages</span><strong>{data.pages}</strong></div>
          </div>
          <div className="cards-grid">
            <article className="panel">
              <p className="panel__title">Recent contact</p>
              <LeadTable rows={data.recent_contacts} href="/submissions/contact" />
            </article>
            <article className="panel">
              <p className="panel__title">Recent requests</p>
              <LeadTable rows={data.recent_requests} href="/submissions/requests" />
            </article>
          </div>
        </>
      ) : (
        <p className="muted">Loading…</p>
      )}
    </AdminShell>
  );
}

function LeadTable({
  rows,
  href,
}: {
  rows: { id: number; name: string; company: string; email: string; created_at: string }[];
  href: string;
}) {
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Company</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td>{r.name}<div className="muted">{r.email}</div></td>
            <td>{r.company}</td>
            <td><Link href={`${href}/${r.id}`}>Open</Link></td>
          </tr>
        ))}
        {rows.length === 0 ? (
          <tr><td colSpan={3} className="muted">None yet</td></tr>
        ) : null}
      </tbody>
    </table>
  );
}
