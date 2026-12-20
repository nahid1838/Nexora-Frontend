"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import styles from "./ProductCard.module.css";

export function ProductCover({ src, sizes, alt = "" }: { src: string; sizes?: string; alt?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src.startsWith("https://i.ibb.co/")) {
    return <span className={styles.fallback}>Preview unavailable</span>;
  }

  return <Image src={src} alt={alt} fill sizes={sizes ?? "(max-width: 620px) 100vw, (max-width: 980px) 50vw, (max-width: 1400px) 33vw, 410px"}
    onError={() => setFailed(true)} />;
}

type Preview = { shortDescription: string; file: { type: string; bytes: number } };

// Fetch extra information only when someone opens this card.
export function ProductPreview({ id, name }: { id: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [open, setOpen] = useState(false);
  const query = useQuery({
    queryKey: ["product-preview", id],
    enabled: open,
    retry: false,
    queryFn: async () => {
      const response = await browserApi.get<ApiResult<Preview>>("/products/" + id);
      return response.data.data;
    },
  });

  return (
    <>
      <button className={styles.quick} aria-label={"Quick preview of " + name} title="Quick preview" aria-haspopup="dialog"
        onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
      <dialog ref={dialog} className={styles.preview} aria-labelledby={title} onClose={() => setOpen(false)}>
        <h3 id={title}>{name}</h3>
        {query.isError ? <p role="alert">This product is currently unavailable.</p>
          : query.isPending || query.isFetching ? <p role="status">Loading details…</p>
          : <>
            <p>{query.data.shortDescription}</p>
            <strong>{query.data.file.type.toUpperCase()} · {Math.ceil(query.data.file.bytes / 1024)} KB</strong>
          </>}
        <button className={styles.action} onClick={() => dialog.current?.close()}>Close</button>
      </dialog>
    </>
  );
}
