"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./MarketplaceHighlights.module.css";

export function CreatorPhoto({ name, image }: { name: string; image: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("");

  return (
    <span className={styles.avatar} aria-hidden="true">
      {image?.startsWith("https://") && !failed ? (
        <Image src={image} alt="" width={72} height={72} unoptimized referrerPolicy="no-referrer"
          onError={() => setFailed(true)} />
      ) : initials.toUpperCase()}
    </span>
  );
}
