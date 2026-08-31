"use client";

import { previewSrc } from "@/lib/preview";
import { useEffect, useState } from "react";

export function ImagePreview({
  src,
  alt = "",
}: {
  src?: string | null;
  alt?: string;
}) {
  const url = previewSrc(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  if (!url) return null;
  if (failed) {
    return <p className="muted">Preview unavailable — check the image link.</p>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="preview"
      src={url}
      alt={alt}
      onError={() => setFailed(true)}
    />
  );
}
