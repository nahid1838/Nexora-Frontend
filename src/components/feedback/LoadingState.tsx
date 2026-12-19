import ui from "@/components/ui/public.module.css";
import styles from "./feedback.module.css";

export function LoadingState({ label = "Loading page…" }: { label?: string }) {
  return (
    <div className={styles.loading}>
      <div className={styles.preview}>
        <p role="status">{label}</p>
        <div className={styles.lines} aria-hidden="true" />
      </div>
      <div className={`${ui.section} ${styles.cards}`} aria-hidden="true">
        <div />
        <div />
      </div>
    </div>
  );
}
