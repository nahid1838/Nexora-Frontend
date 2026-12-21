"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarDays, Store, UserRound } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { BuyerProfileEditor } from "./BuyerProfileEditor";
import { BuyerActivity, type Activity } from "./BuyerActivity";

type Account = {
  activity: Activity;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  phone: string | null;
  bio: string | null;
  joinedAt: string;
  applicationStatus: "Pending" | "Approved" | "Rejected" | null;
};

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const card = "min-w-0 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm";
const interactive = card + " transition-colors hover:border-red-300 hover:bg-red-50/40";
const icon = "size-9 rounded-xl bg-red-50 p-2 text-red-700";

function AccountStats({ account }: { account: Account }) {
  const reduced = useReducedMotion();
  const fields = [account.name, account.email, account.image, account.phone, account.bio];
  const filled = fields.filter(value => value?.trim()).length;
  const progress = filled / fields.length;
  const status = account.applicationStatus;

  return (
    <section aria-label="Account overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Link href="/dashboard/buyer/profile" className={interactive}>
        <h2 className="flex items-center gap-2 text-sm font-semibold"><UserRound className={icon} />
          Profile details <ArrowUpRight className="ml-auto text-zinc-500" size={17} />
        </h2>
        <p className="mt-4 flex flex-wrap items-baseline gap-2">
          <strong className="text-2xl tracking-tight">{Math.round(progress * 100)}%</strong>
          <span className="text-sm text-zinc-600">{filled} of {fields.length} fields filled</span>
        </p>
        <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100">
          <motion.div className="h-full origin-left rounded-full bg-[#d91c22]"
            initial={reduced ? false : { scaleX: 0 }} animate={{ scaleX: progress }}
            transition={{ duration: reduced ? 0 : .55, ease: "easeOut" }} />
        </div>
      </Link>
      <div className={card}>
        <h2 className="flex items-center gap-2 text-sm font-semibold"><CalendarDays className={icon} />Member since</h2>
        <p className="mt-4 text-2xl font-bold tracking-tight">{date.format(new Date(account.joinedAt))}</p>
        <p className="mt-1 text-sm text-zinc-600">{account.emailVerified ? "Email verified" : "Email unverified"}</p>
      </div>
      <Link href="/become-a-seller#application" className={interactive + " sm:col-span-2 xl:col-span-1"}>
        <h2 className="flex items-center gap-2 text-sm font-semibold"><Store className={icon} />
          Seller application <ArrowUpRight className="ml-auto text-zinc-500" size={17} />
        </h2>
        <p className="mt-4 text-2xl font-bold tracking-tight">{status ?? "Not applied"}</p>
        <p className="mt-1 text-sm text-zinc-600">
          {!status ? "Start an application" : status === "Rejected" ? "Read feedback and reapply" : "View application"}
        </p>
      </Link>
    </section>
  );
}

function ContactDetails({ account, memberId }: { account: Account; memberId: string }) {
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Account details</h2>
        <BuyerProfileEditor memberId={memberId} account={account} />
      </div>
      <dl className="mt-3 divide-y divide-zinc-100 text-sm">
        {[
          ["Email", account.email],
          ["Email status", account.emailVerified ? "Verified" : "Unverified"],
          ["Phone", account.phone],
          ["Bio", account.bio],
          ["Member since", date.format(new Date(account.joinedAt))],
        ].map(([label, value]) => (
          <div key={label} className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr]">
            <dt className="font-semibold text-zinc-600">{label}</dt>
            <dd className="whitespace-pre-wrap wrap-anywhere">{value || "Not provided"}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-relaxed text-zinc-600">Profile progress counts your name, email, photo, phone and bio. Phone and bio are optional.</p>
    </section>
  );
}

export function BuyerAccount({ memberId, details = false }: { memberId: string; details?: boolean }) {
  const query = useQuery({
    queryKey: ["buyer", "account", memberId],
    queryFn: async ({ signal }) => {
      const headers = await memberHeaders(memberId);
      const response = await browserApi.get<ApiResult<Account>>("/dashboard/buyer", { headers, signal });
      return response.data.data;
    },
    retry: false, gcTime: 0, staleTime: 0,
  });
  if (query.isPending) return (
    <div role="status" className={card + " motion-safe:animate-pulse"}>Loading account details…</div>
  );
  if (query.isError) return (
    <div role="alert" className={card + " flex flex-wrap items-center justify-between gap-3 text-sm"}>
      Couldn’t load your account details.
      <Button onClick={() => query.refetch()}>Try again</Button>
    </div>
  );
  if (details) return <ContactDetails memberId={memberId} account={query.data} />;
  return (
    <>
      <BuyerActivity activity={query.data.activity} memberId={memberId} />
      <AccountStats account={query.data} />
    </>
  );
}
