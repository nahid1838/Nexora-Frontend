"use client";

import { useQuery } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { AdminIcon } from "./AdminIcon";
import { AdminPanel } from "./AdminPanel";
import { CategoryChart, RegistrationChart } from "./AnalyticsCharts";
import styles from "./analytics.module.css";

export type Overview = {
  totalUsers: number;
  roles: { Buyer: number; Seller: number; Admin: number };
  totalProducts: number;
  pendingProducts: number;
  pendingApplications: number;
  registrations: { month: string; count: number }[];
  categories: { name: string; count: number }[];
};

async function getOverview(memberId: string) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<Overview>>("/dashboard/admin", { headers });
  return response.data.data;
}

export function AdminAnalytics({ memberId }: { memberId: string }) {
  const query = useQuery({
    queryKey: ["admin", "overview", memberId],
    queryFn: () => getOverview(memberId),
    retry: false,
    gcTime: 0,
  });

  if (query.isPending) return <p role="status">Loading marketplace statistics…</p>;
  if (query.isError) {
    return (
      <AdminPanel title="Statistics unavailable">
        <p role="alert">We couldn’t load the latest marketplace data.</p>
        <button className={styles.retry} onClick={() => query.refetch()}>Try again</button>
      </AdminPanel>
    );
  }

  const data = query.data;
  const cards = [
    { label: "Total users", value: data.totalUsers, icon: "user" },
    { label: "Total products", value: data.totalProducts, icon: "catalog" },
    { label: "Pending products", value: data.pendingProducts, icon: "clock" },
    { label: "Pending seller applications", value: data.pendingApplications, icon: "shield" },
  ] as const;

  return (
    <div className={styles.grid}>
      <dl aria-label="Marketplace totals" className={styles.cards}>
        {cards.map(card => (
          <div key={card.label}>
            <dt><AdminIcon name={card.icon} />{card.label}</dt>
            <dd>{card.value.toLocaleString("en-US")}</dd>
          </div>
        ))}
      </dl>
      <AdminPanel title="Products by category">
        <CategoryChart categories={data.categories} total={data.totalProducts} />
      </AdminPanel>
      <AdminPanel title="New registrations">
        <RegistrationChart registrations={data.registrations} />
      </AdminPanel>
      <AdminPanel title="Users by role">
        <dl className={styles.roles}>
          {Object.entries(data.roles).map(([role, count]) => (
            <div key={role}>
              <dt>{role}s</dt><dd>{count.toLocaleString("en-US")}</dd>
              <dd aria-hidden="true"><span style={{ width: (data.totalUsers ? count / data.totalUsers * 100 : 0) + "%" }} /></dd>
            </div>
          ))}
        </dl>
      </AdminPanel>
    </div>
  );
}
