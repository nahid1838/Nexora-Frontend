"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import styles from "./ProductCard.module.css";

export function ProductCover({ src, sizes }: { src: string; sizes?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src.startsWith("https://i.ibb.co/")) {
    return <span className={styles.fallback}>Preview unavailable</span>;
  }

  return <Image src={src} alt="" fill sizes={sizes ?? "(max-width: 620px) 100vw, (max-width: 980px) 50vw, (max-width: 1400px) 33vw, 410px"}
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
      <button className={styles.action} aria-label={"View Details for " + name} aria-haspopup="dialog"
        onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
        View Details <span aria-hidden="true">↗</span>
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
