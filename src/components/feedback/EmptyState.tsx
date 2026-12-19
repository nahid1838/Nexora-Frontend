import type { ReactNode } from "react";
import styles from "./feedback.module.css";

type EmptyStateProps = {
  title: string;
  message: string;
  action?: ReactNode;
};

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <section className={styles.empty}>
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M6 26 14 10h20l8 16v12H6Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M6 26h11l3 5h8l3-5h11" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <div role="status">
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
      {action}
    </section>
  );
}
