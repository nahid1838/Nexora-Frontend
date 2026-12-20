import styles from "./product.module.css";

export default function LoadingProduct() {
  return <main className={styles.page}><p role="status">Loading product details…</p></main>;
}
