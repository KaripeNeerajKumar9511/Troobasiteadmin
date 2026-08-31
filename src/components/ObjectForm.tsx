"use client";

import { humanize, isHiddenKey, isHtmlKey, isImageKey } from "@/lib/labels";
import { ImageField } from "@/components/ImageField";

type Props = {
  value: unknown;
  onChange: (value: unknown) => void;
  path?: string;
};

function isSimple(v: unknown) {
  return (
    typeof v === "string" ||
    typeof v === "number" ||
    typeof v === "boolean" ||
    v == null
  );
}

export function ObjectForm({ value, onChange, path = "" }: Props) {
  if (value == null) return null;

  if (typeof value === "string") {
    const long = value.length > 70 || value.includes("\n");
    return long ? (
      <textarea value={value} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <input value={value} onChange={(e) => onChange(e.target.value)} />
    );
  }

  if (typeof value === "number") {
    return (
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="check">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
        />{" "}
        Yes
      </label>
    );
  }

  if (Array.isArray(value)) {
    const isStrings = value.every((v) => typeof v === "string");
    return (
      <div className="cards-grid">
        {value.map((item, i) => (
          <article className="panel" key={`${path}-${i}`}>
            <div className="list-card__head">
              <p className="panel__title">Item {i + 1}</p>
              <button
                className="btn danger"
                type="button"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
            {isStrings ? (
              <input
                value={String(item)}
                onChange={(e) => {
                  const next = [...value];
                  next[i] = e.target.value;
                  onChange(next);
                }}
              />
            ) : (
              <ObjectForm
                value={item}
                path={`${path}.${i}`}
                onChange={(v) => {
                  const next = [...value];
                  next[i] = v;
                  onChange(next);
                }}
              />
            )}
          </article>
        ))}
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            if (isStrings) onChange([...value, ""]);
            else if (value[0] && typeof value[0] === "object") {
              const blank: Record<string, unknown> = {};
              for (const k of Object.keys(value[0] as object)) blank[k] = "";
              onChange([...value, blank]);
            } else onChange([...value, ""]);
          }}
        >
          Add
        </button>
      </div>
    );
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([k]) => !isHtmlKey(k) && !isHiddenKey(k),
    );
    const simple = entries.filter(([, v]) => isSimple(v));
    const nested = entries.filter(([, v]) => !isSimple(v));

    return (
      <>
        {simple.length ? (
          <div className="cards-grid">
            {simple.map(([k, v]) => (
              <div className="field" key={k}>
                <label>{humanize(k)}</label>
                {isImageKey(k) && typeof v === "string" ? (
                  <ImageField
                    value={v}
                    onChange={(url) =>
                      onChange({ ...(value as Record<string, unknown>), [k]: url })
                    }
                  />
                ) : (
                  <ObjectForm
                    value={v}
                    path={`${path}.${k}`}
                    onChange={(next) =>
                      onChange({ ...(value as Record<string, unknown>), [k]: next })
                    }
                  />
                )}
              </div>
            ))}
          </div>
        ) : null}
        {nested.map(([k, v]) => (
          <div key={k}>
            <p className="section-label">{humanize(k)}</p>
            <ObjectForm
              value={v}
              path={`${path}.${k}`}
              onChange={(next) =>
                onChange({ ...(value as Record<string, unknown>), [k]: next })
              }
            />
          </div>
        ))}
      </>
    );
  }

  return null;
}
