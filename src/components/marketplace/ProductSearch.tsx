"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type FormEvent } from "react";
import { searchKeyword, searchUrl } from "./searchUrl";
import styles from "./Discovery.module.css";

type Props = {
  query: string;
  filters: Record<string, string>;
};

export function ProductSearch({ query, filters }: Props) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  // Next.js can restore the edited Home form when Back reopens a cached page.
  useEffect(() => {
    if (input.current) input.current.value = query;
  }, [query]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.current) return;
    const keyword = searchKeyword(input.current.value);
    input.current.value = keyword;
    router.push(searchUrl(keyword, filters));
  }

  return (
    <form action="/explore#discover" role="search" className={styles.search} key={query} onSubmit={submit}>
      {Object.entries(filters).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label className={styles.field}>
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
        </svg>
        <input ref={input} type="search" name="q" aria-label="Search products" defaultValue={query}
          maxLength={120} placeholder="Search products" />
      </label>
      <button type="submit">Search</button>
    </form>
  );
}
