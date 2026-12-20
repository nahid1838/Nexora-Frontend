import Link from "next/link";
import { searchUrl } from "./searchUrl";
import styles from "./Discovery.module.css";

export type Category = { id: string; slug: string; name: string; productCount: number };

const icons: Record<string, string> = {
  all: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "website-templates": "M3 4h18v16H3z M3 9h18 M8 9v11",
  "ui-kits-design": "M3 3h7v18H3z M14 3h7v7h-7z M14 14h7v7h-7z",
  "source-code-scripts": "m7 7-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16",
  "graphics-illustrations": "M3 4h18v16H3z M3 17l5-5 4 4 4-6 5 7 M8 8h1",
  "e-books-assets": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  "presentation-templates": "M2 4h20 M4 4v12h16V4 M12 16v5 M8 21l4-3 4 3",
  recent: "M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9 M12 7v5l4 2",
  best: "m3 17 7-7 4 4 7-9 M14 5h7v7",
  sale: "M5 19 19 5 M7 4a3 3 0 1 0 .1 0 M17 14a3 3 0 1 0 .1 0",
};

function Icon({ name }: { name: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name] ?? icons.all} />
    </svg>
  );
}

type Props = { categories: Category[] | null; filters: Record<string, string>; query: string };

export function CategoryNav({ categories, filters, query }: Props) {
  const { category, ...withoutCategory } = filters;
  const { sort, ...withoutSort } = filters;
  const { onSale, ...withoutSale } = filters;
  const total = categories?.reduce((sum, item) => sum + item.productCount, 0);
  const shortcuts = [
    { id: "recent", name: "New arrivals", active: sort === "recent",
      href: searchUrl(query, sort === "recent" ? withoutSort : { ...filters, sort: "recent" }) },
    { id: "best", name: "Best sellers", active: sort === "best",
      href: searchUrl(query, sort === "best" ? withoutSort : { ...filters, sort: "best" }) },
    { id: "sale", name: "On sale", active: !!onSale,
      href: searchUrl(query, onSale ? withoutSale : { ...filters, onSale: "true" }) },
  ];
  return (
    <nav aria-label="Product categories" className={styles.nav}>
      <h3>Categories</h3>
      <form action="/explore#discover" method="get" className={styles.picker}>
        {query && <input type="hidden" name="q" value={query} />}
        {Object.entries(withoutCategory).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
        <select aria-label="Product category" name="category" key={category ?? ""} defaultValue={category ?? ""}>
          <option value="">All products</option>
          {categories?.map(item => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
        <button type="submit">Go</button>
      </form>
      <div className={styles.links}>
        <Link href={searchUrl(query, withoutCategory)} aria-current={!category ? "true" : undefined}>
          <Icon name="all" />All products {total !== undefined && <span>{total}</span>}
        </Link>
        {categories?.map(item => (
          <Link key={item.id} href={searchUrl(query, { ...filters, category: item.slug })} prefetch={false}
            aria-current={category === item.slug ? "true" : undefined}>
            <Icon name={item.slug} />{item.name}
          </Link>
        ))}
        {!categories && <p role="status">Categories unavailable</p>}
      </div>
      <div className={styles.links}>
        {shortcuts.map(item => (
          <Link key={item.id} href={item.href} prefetch={false}
            aria-current={item.active ? "true" : undefined}>
            <Icon name={item.id} />{item.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
