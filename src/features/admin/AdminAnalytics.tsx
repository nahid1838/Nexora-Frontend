"use client";

import { useQuery } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { price } from "@/components/marketplace/ProductCard";
import { AdminIcon } from "./AdminIcon";
import { AdminPanel } from "./AdminPanel";
import { CategoryChart, RegistrationChart, RevenueChart } from "./AnalyticsCharts";
import styles from "./analytics.module.css";

export type Overview = {
  totalUsers: number;
  roles: { Buyer: number; Seller: number; Admin: number };
  totalProducts: number;
  pendingProducts: number;
  pendingApplications: number;
  totalOrders: number;
  totalSales: number;
  totalEarnings: number;
  registrations: { month: string; count: number }[];
  sales: { month: string; units: number; gross: number }[];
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
  // Gross and commission come only from Completed orders whose payment is Paid.
  const cards = [
    { label: "Total Earnings", value: data.totalEarnings, icon: "wallet", detail: "10% platform commission", money: true },
    { label: "Total Sales", value: data.totalSales, icon: "receipt", detail: "Gross value of verified sales", money: true },
    { label: "Total Users", value: data.totalUsers, icon: "user", detail: "All registered accounts", money: false },
    { label: "Total Products", value: data.totalProducts, icon: "catalog", detail: "Includes archived products", money: false },
    { label: "Pending Products", value: data.pendingProducts, icon: "clock", detail: "Awaiting product review", money: false },
    { label: "Pending Sellers", value: data.pendingApplications, icon: "shield", detail: "Applications awaiting review", money: false },
    { label: "Total Orders", value: data.totalOrders, icon: "box", detail: "All marketplace orders", money: false },
  ] as const;

  return (
    <div className={styles.grid}>
      <dl aria-label="Marketplace totals" className={styles.cards}>
        {cards.map(card => (
          <div key={card.label}>
            <dt><AdminIcon name={card.icon} />{card.label}</dt>
            <dd>{card.money ? price(card.value) : card.value.toLocaleString("en-US")}</dd>
            <dd className={styles.detail}>{card.detail}</dd>
          </div>
        ))}
      </dl>
      <AdminPanel title="New registrations">
        <RegistrationChart registrations={data.registrations} />
      </AdminPanel>
      <AdminPanel title="Products by category">
        <CategoryChart categories={data.categories} total={data.totalProducts} />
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
      <AdminPanel title="Sales and revenue">
        <RevenueChart sales={data.sales} />
      </AdminPanel>
    </div>
  );
}
