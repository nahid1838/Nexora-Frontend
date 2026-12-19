import Link from "next/link";
import styles from "./public.module.css";

export function Breadcrumb({ label }: { label: string }) {
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
      <Link href="/">Home</Link>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="m6 3 5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
      <span aria-current="page">{label}</span>
    </nav>
  );
}
