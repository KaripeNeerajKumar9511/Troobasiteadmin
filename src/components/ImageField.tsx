"use client";

import { ImagePreview } from "@/components/ImagePreview";
import { api } from "@/lib/api";
import { useRef, useState } from "react";

type Asset = { id: number; url: string; alt: string };

export async function uploadImage(file: File, alt = ""): Promise<Asset> {
  const body = new FormData();
  body.append("file", file);
  if (alt) body.append("alt", alt);
  return api<Asset>("/api/admin/media/", { method: "POST", body });
}

export async function replaceImage(id: number, file: File, alt = ""): Promise<Asset> {
  const body = new FormData();
  body.append("file", file);
  if (alt) body.append("alt", alt);
  return api<Asset>(`/api/admin/media/${id}/`, { method: "PATCH", body });
}

export function ImageField({
  value,
  alt = "",
  onChange,
  onAltChange,
  assetId,
  onReplaced,
}: {
  value?: string;
  alt?: string;
  onChange: (url: string) => void;
  onAltChange?: (alt: string) => void;
  assetId?: number;
  onReplaced?: (asset: Asset) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = () => inputRef.current?.click();

  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const asset = assetId
        ? await replaceImage(assetId, file, alt)
        : await uploadImage(file, alt);
      onChange(asset.url);
      onReplaced?.(asset);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="image-field">
      {value ? (
        <ImagePreview src={value} alt={alt} />
      ) : (
        <button className="image-field__empty" type="button" onClick={pick} disabled={busy}>
          {busy ? "Uploading…" : "Add image"}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      <div className="toolbar" style={{ margin: "8px 0 0" }}>
        <button className="btn secondary" type="button" onClick={pick} disabled={busy}>
          {busy ? "Uploading…" : value ? "Replace image" : "Upload image"}
        </button>
      </div>
      {onAltChange ? (
        <div className="field" style={{ marginTop: 10, marginBottom: 0 }}>
          <label>What is in this photo?</label>
          <input
            value={alt}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Short description"
          />
        </div>
      ) : null}
      {error ? <p className="flash err">{error}</p> : null}
    </div>
  );
}
