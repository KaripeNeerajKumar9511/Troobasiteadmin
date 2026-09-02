"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import { requestSections } from "@/lib/submission-fields";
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

  const payload =
    row && typeof row.payload === "object" && row.payload
      ? (row.payload as Record<string, unknown>)
      : {};
  const sections = requestSections(payload);
  const submittedAt =
    typeof row?.created_at === "string" || typeof row?.created_at === "number"
      ? new Date(row.created_at).toLocaleString()
      : "—";

  return (
    <AdminShell>
      <p><Link href="/submissions/requests">← Request leads</Link></p>
      <h1>Flow Analysis submission</h1>
      {error ? <p className="flash err">{error}</p> : null}
      {row ? (
        <>
          <p className="muted">Submitted {submittedAt}</p>
          {sections.map((section) => (
            <section className="sub-card" key={section.title}>
              <h2>{section.title}</h2>
              {section.rows.map((item) => (
                <div className="sub-row" key={item.label}>
                  <p className="sub-label">{item.label}</p>
                  <p className="sub-value">{item.value}</p>
                </div>
              ))}
            </section>
          ))}
        </>
      ) : (
        <p className="muted">Loading…</p>
      )}
    </AdminShell>
  );
}
