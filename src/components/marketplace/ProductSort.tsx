"use client";

import { useRouter } from "next/navigation";
import { sortOptions } from "./filterValues";
import { searchUrl } from "./searchUrl";
import styles from "./Discovery.module.css";

type Props = { query: string; filters: Record<string, string> };

export function ProductSort({ query, filters }: Props) {
  const router = useRouter();

  return (
    <label className={styles.sort}>
      Sort by
      <select name="sort" value={filters.sort ?? "recent"} onChange={event => {
        const next = { ...filters, sort: event.currentTarget.value };
        router.push(searchUrl(query, next), { scroll: false });
      }}>
        {sortOptions.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}
