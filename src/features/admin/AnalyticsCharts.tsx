import type { CSSProperties } from "react";
import { price } from "@/components/marketplace/ProductCard";
import type { Overview } from "./AdminAnalytics";
import styles from "./analytics.module.css";

const colors = ["var(--accent)", "#ef6777", "#36aac0", "#ebaa32", "#9962dc", "#9298b4"];

export function CategoryChart({ categories, total }: { categories: Overview["categories"]; total: number }) {
  if (!total) return <p className={styles.empty}>No products yet. Categories will appear after the first submission.</p>;

  // Keep the ring readable without losing any products from the total.
  const groups = categories.slice(0, 5);
  const rest = categories.slice(5);
  if (rest.length) groups.push({ name: "Other categories", count: rest.reduce((sum, row) => sum + row.count, 0) });
  const segments = groups.map((group, index) => {
    const previous = groups.slice(0, index).reduce((sum, row) => sum + row.count, 0);
    return colors[index] + " " + previous / total * 100 + "% " + (previous + group.count) / total * 100 + "%";
  });

  return (
    <>
      <div className={styles.ring} style={{ background: "conic-gradient(" + segments.join(", ") + ")" }}>
        <span>{total.toLocaleString("en-US")}<small>Products</small></span>
      </div>
      <ul className={styles.legend}>
        {groups.map((group, index) => (
          <li key={index}>
            <i aria-hidden="true" style={{ background: colors[index] }} />
            {group.name}<strong>{group.count.toLocaleString("en-US")}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

export function RegistrationChart({ registrations }: Pick<Overview, "registrations">) {
  const max = Math.max(...registrations.map(row => row.count));
  if (!max) return <p className={styles.empty}>No registrations in the last six months.</p>;
  return (
    <>
      <p className={styles.caption}>Last six months · Dhaka time · Current month to date</p>
      <ol className={styles.chart}>
        {registrations.map(({ month, count }) => {
          const date = new Date(month + "-01T00:00:00Z");
          return (
            <li key={month}>
              <time dateTime={month}>
                {date.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}
                <span className="sr-only"> {month.slice(0, 4)}</span>
              </time>
              <strong>{count.toLocaleString("en-US")}</strong>
              <span aria-hidden="true" style={{ "--size": count / max * 100 + "%" } as CSSProperties} />
            </li>
          );
        })}
      </ol>
    </>
  );
}

// Bars show verified gross per month; the units read as sales volume.
export function RevenueChart({ sales }: Pick<Overview, "sales">) {
  const max = Math.max(...sales.map(row => row.gross));
  if (!max) return <p className={styles.empty}>No verified sales in the last six months.</p>;
  return (
    <>
      <p className={styles.caption}>Last six months · Dhaka time · Completed and paid orders</p>
      <ol className={styles.chart}>
        {sales.map(({ month, units, gross }) => {
          const date = new Date(month + "-01T00:00:00Z");
          return (
            <li key={month}>
              <time dateTime={month}>
                {date.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}
                <span className="sr-only"> {month.slice(0, 4)}</span>
              </time>
              <strong>{price(gross)} · {units} units</strong>
              <span aria-hidden="true" style={{ "--size": gross / max * 100 + "%" } as CSSProperties} />
            </li>
          );
        })}
      </ol>
    </>
  );
}
