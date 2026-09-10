"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearToken, getToken } from "@/lib/api";

const GROUPS: { label: string; links: readonly [string, string][] }[] = [
  {
    label: "Inbox",
    links: [
      ["/dashboard", "Dashboard"],
      ["/submissions/contact", "Contact form"],
      ["/submissions/requests", "Flow requests"],
    ],
  },
  {
    label: "Newsletters",
    links: [
      ["/newsletters/subscribed", "Subscribed"],
      ["/newsletters/unsubscribed", "Unsubscribed"],
      ["/newsletters/send", "Send newsletter"],
    ],
  },
  {
    label: "Website",
    links: [
      ["/pages", "Pages"],
      ["/settings", "Header & footer"],
      ["/typography", "Fonts"],
    ],
  },
  {
    label: "Photos & stories",
    links: [
      ["/media", "Images"],
      ["/team", "Team"],
      ["/case-studies", "Case studies"],
      ["/blogs", "Blog"],
      ["/solutions", "Solutions"],
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="shell">
        <aside className="side">
          <p className="brand">Trooba Admin</p>
        </aside>
        <div className="main">
          <p className="muted">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <aside className="side">
        <p className="brand">Trooba Admin</p>
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="side-label">{group.label}</p>
            {group.links.map(([href, label]) => {
              const active =
                href === "/dashboard"
                  ? path === href
                  : path === href || path.startsWith(`${href}/`);
              return (
                <Link key={href} href={href} className={active ? "active" : ""}>
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
        <div className="spacer" />
        <button
          className="linkish"
          type="button"
          onClick={() => {
            clearToken();
            router.replace("/login");
          }}
        >
          Log out
        </button>
      </aside>
      <div className="main">{children}</div>
    </div>
  );
}
