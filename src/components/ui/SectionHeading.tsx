import type { ReactNode } from "react";
import styles from "./public.module.css";

type SectionHeadingProps = {
  id: string;
  label: string;
  children: ReactNode;
};

export function SectionHeading({ id, label, children }: SectionHeadingProps) {
  return (
    <>
      <p className={styles.label}>{label}</p>
      <h2 id={id} className={styles.heading}>{children}</h2>
    </>
  );
}
