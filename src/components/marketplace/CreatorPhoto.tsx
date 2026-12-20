"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./MarketplaceHighlights.module.css";

export function CreatorPhoto({ name, image, large = false }: { name: string; image: string | null; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const size = large ? 112 : 72;
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("");

  return (
    <span className={large ? styles.avatar + " " + styles.large : styles.avatar} aria-hidden="true">
      {image?.startsWith("https://") && !failed ? (
        <Image src={image} alt="" width={size} height={size} unoptimized={!image.startsWith("https://i.ibb.co/") || image.includes("?")} referrerPolicy="no-referrer"
          onError={() => setFailed(true)} />
      ) : initials.toUpperCase()}
    </span>
  );
}
