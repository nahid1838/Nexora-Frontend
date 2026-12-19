import type { ReactNode } from "react";
import styles from "./feedback.module.css";

type FeedbackPageProps = {
  artwork: ReactNode;
  title: string;
  message: string;
  children: ReactNode;
  announceError?: boolean;
};

export function FeedbackPage({ artwork, title, message, children, announceError }: FeedbackPageProps) {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <div className={styles.artwork} aria-hidden="true">{artwork}</div>
        <div role={announceError ? "alert" : undefined}>
          <h1>{title}</h1>
          <p>{message}</p>
        </div>
        <div className={styles.actions}>{children}</div>
      </div>
    </main>
  );
}
