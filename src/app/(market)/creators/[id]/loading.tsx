import styles from "./store.module.css";

export default function LoadingStore() {
  return <main className={styles.page}><p role="status">Loading creator store…</p></main>;
}
