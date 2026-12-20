import styles from "./Discovery.module.css";

type Props = {
  action: string;
  query: string;
  category?: string;
};

export function ProductSearch({ action, query, category }: Props) {
  return (
    <form action={action} role="search" className={styles.search} key={query}>
      {category && <input type="hidden" name="category" value={category} />}
      <label className={styles.field}>
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
        </svg>
        <input type="search" name="q" aria-label="Search products" defaultValue={query}
          maxLength={120} placeholder="Search products" />
      </label>
      <button type="submit">Search</button>
    </form>
  );
}
