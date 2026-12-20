"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./UserAvatar.module.css";

type Props = {
  name: string;
  image?: string | null;
  className: string;
  size: number;
  roleColor?: string;
  singleLetter?: boolean;
};

function photoUrl(image: Props["image"]) {
  const value = image?.trim();
  if (!value || !/^https:\/\/\S+$/i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

export function UserAvatar({ image, name, className, size, roleColor, singleLetter }: Props) {
  const src = photoUrl(image);
  const initials = name.trim().split(/\s+/).slice(0, singleLetter ? 1 : 2)
    .map(word => Array.from(word)[0]).join("").toUpperCase() || "?";

  return (
    <span className={styles.avatar + " " + className} data-role={roleColor} aria-hidden="true">
      {src ? <Photo key={src} src={src} size={size} initials={initials} /> : initials}
    </span>
  );
}

// A new URL remounts this component so a failed photo never hides its replacement.
function Photo({ src, size, initials }: { src: string; size: number; initials: string }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  if (state === "failed") return initials;
  return (
    <>
      {state === "loading" && initials}
      <Image src={src} alt="" width={size} height={size} referrerPolicy="no-referrer"
        unoptimized={!src.startsWith("https://i.ibb.co/") || src.includes("?")}
        style={{ opacity: state === "ready" ? 1 : 0 }}
        onLoad={() => setState("ready")} onError={() => setState("failed")} />
    </>
  );
}
