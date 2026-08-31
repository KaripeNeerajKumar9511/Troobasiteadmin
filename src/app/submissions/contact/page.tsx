"use client";

import { SubmissionList } from "@/components/SubmissionList";

export default function ContactListPage() {
  return (
    <SubmissionList
      title="Contact form members"
      path="/api/admin/submissions/contact/"
      baseHref="/submissions/contact"
    />
  );
}
