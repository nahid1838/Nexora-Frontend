import Link from "next/link";
import styles from "./store.module.css";

export default function MissingStore() {
  return (
    <main className={styles.page}>
      <div className={styles.message}>
        <h1>Store not found</h1>
        <p>This store isn’t available. <Link href="/explore">Explore other products</Link></p>
      </div>
    </main>
  );
}
