"use client";

import { AdminShell } from "@/components/AdminShell";
import { ImageField } from "@/components/ImageField";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type NavChild = {
  label: string;
  href: string;
  current?: string;
};

type NavItem = {
  label: string;
  href: string;
  current?: string;
  mobileLabel?: string;
  children?: NavChild[];
};

type FooterLink = { label: string; href: string; external?: boolean };
type FooterCol = { heading: string; links: FooterLink[] };

type Settings = {
  logo_url: string;
  nav: NavItem[];
  footer: {
    tagline: string;
    copyright: string;
    cta?: { label: string; href: string };
    columns: FooterCol[];
  };
  seo: Record<string, string>;
  typography: unknown;
};

export default function SettingsPage() {
  const [data, setData] = useState<Settings | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<Settings>("/api/admin/settings/").then(setData).catch((e) => setError(e.message));
  }, []);

  const save = async () => {
    if (!data) return;
    setError("");
    try {
      const next = await api<Settings>("/api/admin/settings/", {
        method: "PUT",
        body: JSON.stringify(data),
      });
      setData(next);
      setMsg("Saved");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  };

  if (!data) {
    return (
      <AdminShell>
        <h1>Header & footer</h1>
        {error ? <p className="flash err">{error}</p> : <p className="muted">Loading…</p>}
      </AdminShell>
    );
  }

  const cta = data.footer.cta || { label: "Request a Flow Analysis", href: "/flow-analysis" };

  return (
    <AdminShell>
      <div className="page-head">
        <div>
          <h1>Header & footer</h1>
          <p className="muted">Logo, menu, button, and footer links shown on every page.</p>
        </div>
        <button className="btn" type="button" onClick={save}>Save</button>
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      {error ? <p className="flash err">{error}</p> : null}

      <div className="cards-grid">
        <article className="panel">
          <p className="panel__title">Logo</p>
          <ImageField
            value={data.logo_url}
            alt="Logo"
            onChange={(logo_url) => setData({ ...data, logo_url })}
          />
        </article>
        <article className="panel">
          <p className="panel__title">Header button</p>
          <div className="field">
            <label>Button text</label>
            <input
              value={cta.label}
              onChange={(e) =>
                setData({
                  ...data,
                  footer: { ...data.footer, cta: { ...cta, label: e.target.value } },
                })
              }
            />
          </div>
          <div className="field">
            <label>Button link</label>
            <input
              value={cta.href}
              onChange={(e) =>
                setData({
                  ...data,
                  footer: { ...data.footer, cta: { ...cta, href: e.target.value } },
                })
              }
            />
          </div>
        </article>
      </div>

      <p className="section-label">Menu</p>
      <div className="cards-grid">
        {data.nav.map((item, i) => (
          <article className="panel" key={i}>
            <div className="list-card__head">
              <p className="panel__title">Item {i + 1}</p>
              <button
                className="btn danger"
                type="button"
                onClick={() =>
                  setData({ ...data, nav: data.nav.filter((_, j) => j !== i) })
                }
              >
                Remove
              </button>
            </div>
            <div className="field">
              <label>Label</label>
              <input
                value={item.label}
                onChange={(e) => {
                  const nav = [...data.nav];
                  nav[i] = { ...item, label: e.target.value };
                  setData({ ...data, nav });
                }}
              />
            </div>
            <div className="field">
              <label>Link</label>
              <input
                value={item.href}
                onChange={(e) => {
                  const nav = [...data.nav];
                  nav[i] = { ...item, href: e.target.value };
                  setData({ ...data, nav });
                }}
              />
            </div>
            <div className="field">
              <label>Mobile label (optional)</label>
              <input
                value={item.mobileLabel || ""}
                onChange={(e) => {
                  const nav = [...data.nav];
                  nav[i] = { ...item, mobileLabel: e.target.value };
                  setData({ ...data, nav });
                }}
              />
            </div>
            {(item.children || []).map((child, ci) => (
              <div className="grid-2" key={`${child.href}-${ci}`}>
                <div className="field">
                  <label>Dropdown text</label>
                  <input
                    value={child.label}
                    onChange={(e) => {
                      const nav = [...data.nav];
                      const children = [...(item.children || [])];
                      children[ci] = { ...child, label: e.target.value };
                      nav[i] = { ...item, children };
                      setData({ ...data, nav });
                    }}
                  />
                </div>
                <div className="field">
                  <label>Dropdown link</label>
                  <input
                    value={child.href}
                    onChange={(e) => {
                      const nav = [...data.nav];
                      const children = [...(item.children || [])];
                      children[ci] = { ...child, href: e.target.value };
                      nav[i] = { ...item, children };
                      setData({ ...data, nav });
                    }}
                  />
                </div>
                <button
                  className="btn danger"
                  type="button"
                  onClick={() => {
                    const nav = [...data.nav];
                    nav[i] = {
                      ...item,
                      children: (item.children || []).filter((_, j) => j !== ci),
                    };
                    setData({ ...data, nav });
                  }}
                >
                  Remove dropdown link
                </button>
              </div>
            ))}
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                const nav = [...data.nav];
                nav[i] = {
                  ...item,
                  children: [
                    ...(item.children || []),
                    { label: "New dropdown link", href: "/" },
                  ],
                };
                setData({ ...data, nav });
              }}
            >
              Add dropdown link
            </button>
          </article>
        ))}
        <button
          className="btn secondary"
          type="button"
          onClick={() =>
            setData({
              ...data,
              nav: [...data.nav, { label: "New link", href: "/" }],
            })
          }
        >
          Add menu item
        </button>
      </div>

      <p className="section-label">Footer</p>
      <div className="cards-grid">
        <article className="panel">
          <p className="panel__title">Tagline</p>
          <textarea
            value={data.footer.tagline || ""}
            onChange={(e) =>
              setData({ ...data, footer: { ...data.footer, tagline: e.target.value } })
            }
          />
        </article>
        <article className="panel">
          <p className="panel__title">Copyright</p>
          <textarea
            value={data.footer.copyright || ""}
            onChange={(e) =>
              setData({ ...data, footer: { ...data.footer, copyright: e.target.value } })
            }
          />
        </article>
      </div>

      <div className="cards-grid" style={{ marginTop: 14 }}>
        {(data.footer.columns || []).map((col, ci) => (
          <article className="panel" key={ci}>
            <div className="list-card__head">
              <p className="panel__title">Column {ci + 1}</p>
              <button
                className="btn danger"
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    footer: {
                      ...data.footer,
                      columns: data.footer.columns.filter((_, j) => j !== ci),
                    },
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className="field">
              <label>Column heading</label>
              <input
                value={col.heading}
                onChange={(e) => {
                  const columns = [...data.footer.columns];
                  columns[ci] = { ...col, heading: e.target.value };
                  setData({ ...data, footer: { ...data.footer, columns } });
                }}
              />
            </div>
            {col.links.map((link, li) => (
              <div className="grid-2" key={li}>
                <div className="field">
                  <label>Link text</label>
                  <input
                    value={link.label}
                    onChange={(e) => {
                      const columns = [...data.footer.columns];
                      const links = [...col.links];
                      links[li] = { ...link, label: e.target.value };
                      columns[ci] = { ...col, links };
                      setData({ ...data, footer: { ...data.footer, columns } });
                    }}
                  />
                </div>
                <div className="field">
                  <label>Link URL</label>
                  <input
                    value={link.href}
                    onChange={(e) => {
                      const columns = [...data.footer.columns];
                      const links = [...col.links];
                      links[li] = { ...link, href: e.target.value };
                      columns[ci] = { ...col, links };
                      setData({ ...data, footer: { ...data.footer, columns } });
                    }}
                  />
                </div>
                <button
                  className="btn danger"
                  type="button"
                  onClick={() => {
                    const columns = [...data.footer.columns];
                    columns[ci] = {
                      ...col,
                      links: col.links.filter((_, j) => j !== li),
                    };
                    setData({ ...data, footer: { ...data.footer, columns } });
                  }}
                >
                  Remove link
                </button>
              </div>
            ))}
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                const columns = [...data.footer.columns];
                columns[ci] = {
                  ...col,
                  links: [...col.links, { label: "New link", href: "/" }],
                };
                setData({ ...data, footer: { ...data.footer, columns } });
              }}
            >
              Add link
            </button>
          </article>
        ))}
      </div>

      <p className="section-label">Default search listing</p>
      <div className="cards-grid">
        <article className="panel">
          <p className="panel__title">Site title</p>
          <input
            value={data.seo?.siteTitle || ""}
            onChange={(e) => setData({ ...data, seo: { ...data.seo, siteTitle: e.target.value } })}
          />
        </article>
        <article className="panel">
          <p className="panel__title">Site description</p>
          <textarea
            value={data.seo?.siteDescription || ""}
            onChange={(e) =>
              setData({ ...data, seo: { ...data.seo, siteDescription: e.target.value } })
            }
          />
        </article>
        <article className="panel">
          <p className="panel__title">Social share image</p>
          <ImageField
            value={data.seo?.ogImage || ""}
            alt="Social share image"
            onChange={(ogImage) => setData({ ...data, seo: { ...data.seo, ogImage } })}
          />
        </article>
      </div>

      <button className="btn sticky-save" type="button" onClick={save}>
        Save
      </button>
    </AdminShell>
  );
}
