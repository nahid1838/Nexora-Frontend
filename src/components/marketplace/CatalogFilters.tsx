"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { filterNames, ratingOptions } from "./filterValues";
import { searchUrl } from "./searchUrl";
import styles from "./CatalogFilters.module.css";

type Props = { query: string; filters: Record<string, string> };

export function CatalogFilters({ query, filters }: Props) {
  const router = useRouter();
  const context = { ...filters };
  for (const key of filterNames) delete context[key];

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const next = { ...context };
    for (const key of filterNames) {
      const value = String(values.get(key) ?? "").trim();
      if (value) next[key] = value;
    }
    router.push(searchUrl(query, next));
  }

  return (
    <form action="/explore#discover" aria-label="Filter products" onSubmit={apply}
      className={styles.filters} key={searchUrl(query, filters)}>
      {query && <input type="hidden" name="q" value={query} />}
      {Object.entries(context).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <label>Min price (৳)
        <input name="minPrice" inputMode="decimal" maxLength={17} placeholder="0" defaultValue={filters.minPrice} />
      </label>
      <label>Max price (৳)
        <input name="maxPrice" inputMode="decimal" maxLength={17} placeholder="Any" defaultValue={filters.maxPrice} />
      </label>
      <label>Min rating
        <select name="rating" defaultValue={filters.rating ?? ""}>
          <option value="">Any rating</option>
          {ratingOptions.map(rating => <option key={rating} value={rating}>{rating} ★{rating === "5" ? "" : " & up"}</option>)}
        </select>
      </label>
      <label>File type
        <select name="fileType" defaultValue={filters.fileType ?? ""}>
          <option value="">Any type</option>
          <option value="zip">ZIP</option>
        </select>
      </label>
      <button type="submit">Apply filters</button>
      <Link href={searchUrl(query)} onClick={event => event.currentTarget.closest("form")?.reset()}>Reset filters</Link>
    </form>
  );
}
