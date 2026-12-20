import type { ReactNode } from "react";
import styles from "./admin.module.css";

export function AdminPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.panel} aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
