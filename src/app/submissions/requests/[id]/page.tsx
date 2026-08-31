"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [row, setRow] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Record<string, unknown>>(`/api/admin/submissions/requests/${id}/`)
      .then(setRow)
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <AdminShell>
      <p><Link href="/submissions/requests">← Request leads</Link></p>
      <h1>Flow Analysis submission</h1>
      {error ? <p className="flash err">{error}</p> : null}
      {row ? (
        <div className="card">
          <p><strong>name</strong><div>{String(row.name)}</div></p>
          <p><strong>email</strong><div>{String(row.email)}</div></p>
          <p><strong>company</strong><div>{String(row.company)}</div></p>
          <p><strong>created_at</strong><div>{String(row.created_at)}</div></p>
          <div className="field">
            <label>Full payload</label>
            <textarea className="code" readOnly value={JSON.stringify(row.payload, null, 2)} />
          </div>
        </div>
      ) : (
        <p className="muted">Loading…</p>
      )}
    </AdminShell>
  );
}
