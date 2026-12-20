import Link from "next/link";
import styles from "./product.module.css";

export default function MissingProduct() {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <h1>Product not found</h1>
        <p>This listing is unavailable. <Link href="/explore">Explore other products</Link></p>
      </div>
    </main>
  );
}
