"use client";

import { SubmissionList } from "@/components/SubmissionList";

export default function RequestListPage() {
  return (
    <SubmissionList
      title="Flow Analysis request members"
      path="/api/admin/submissions/requests/"
      baseHref="/submissions/requests"
    />
  );
}
