"use client";

import { AdminShell } from "@/components/AdminShell";
import { api } from "@/lib/api";
import { CONTACT_FIELDS } from "@/lib/submission-fields";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

function formatValue(key: string, value: unknown): string {
  if (value == null) return "—";
  if (key === "created_at" && (typeof value === "string" || typeof value === "number")) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toLocaleString();
  }
  if (typeof value === "string") return value.trim() || "—";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "—";
}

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
        <div className="sub-card">
          {CONTACT_FIELDS.map((field) => (
            <div className="sub-row" key={field.key}>
              <p className="sub-label">{field.label}</p>
              <p className={`sub-value${field.key === "problem" ? " sub-value--pre" : ""}`}>
                {formatValue(field.key, row[field.key])}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">Loading…</p>
      )}
    </AdminShell>
  );
}
