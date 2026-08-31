"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [row, setRow] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Record<string, unknown>>(`/api/admin/submissions/contact/${id}/`)
      .then(setRow)
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <AdminShell>
      <p><Link href="/submissions/contact">← Contact leads</Link></p>
      <h1>Contact submission</h1>
      {error ? <p className="flash err">{error}</p> : null}
      {row ? (
        <div className="card">
          {(["name", "email", "company", "role", "problem", "created_at", "message_id"] as const).map(
            (key) => (
              <p key={key}>
                <strong>{key}</strong>
                <div>{String(row[key] ?? "")}</div>
              </p>
            ),
          )}
        </div>
      ) : (
        <p className="muted">Loading…</p>
      )}
    </AdminShell>
  );
}
