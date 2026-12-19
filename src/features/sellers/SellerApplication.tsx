"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SectionHeading } from "@/components/ui/SectionHeading";
import ui from "@/components/ui/public.module.css";
import { ApiError } from "@/lib/api/client";
import { loadSession, sessionKey, type Member } from "@/lib/auth/session";
import { getApplication } from "./application-api";
import { ApplicationForm } from "./ApplicationForm";
import styles from "./application.module.css";

const login = "/login?returnTo=%2Fbecome-a-seller";

function ApplicantPanel({ user }: { user: Member }) {
  const cache = useQueryClient();
  const key = ["seller-application", user.id, user.role];
  const query = useQuery({
    queryKey: key,
    queryFn: () => getApplication(user.id),
    retry: false,
    gcTime: 0,
  });

  if (query.isPending) return <p role="status">Checking your application…</p>;
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 401) {
      return <Link href={login} className={ui.primaryAction}>Sign in again</Link>;
    }
    return (
      <>
        <p role="alert">We couldn’t check your application.</p>
        <button type="button" onClick={() => query.refetch()}>Try again</button>
      </>
    );
  }

  const application = query.data;
  const canApply = user.role === "Buyer" && (!application || application.status === "Rejected");
  return (
    <>
      {application && (
        <div className={styles.status} role="status">
          <strong>{application.status}</strong>
          <h3>{application.storeName}</h3>
          {application.status === "Pending" && <p>Your application is waiting for admin review. You still have Buyer access.</p>}
          {application.status === "Rejected" && <p>You can submit a revised application below.</p>}
          {application.status === "Approved" && <p>An admin approved your application.</p>}
          {application.reason && <p><b>Feedback</b> — {application.reason}</p>}
        </div>
      )}
      {canApply ? (
        <ApplicationForm
          userId={user.id}
          previousName={application?.storeName}
          onSuccess={result => cache.setQueryData(key, result)}
          onConflict={() => query.refetch()}
          login={login}
        />
      ) : user.role === "Seller" ? (
        <Link className={ui.primaryAction} href="/dashboard/seller" prefetch={false}>Seller dashboard</Link>
      ) : (
        <button type="button" onClick={() => query.refetch()} disabled={query.isFetching}>
          {query.isFetching ? "Checking…" : "Refresh status"}
        </button>
      )}
    </>
  );
}

function ApplicationContent() {
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false });
  if (session.isPending) return <p role="status">Checking your account…</p>;
  if (session.isError) return (
    <>
      <p role="alert">We couldn’t check your account.</p>
      <button type="button" onClick={() => session.refetch()}>Retry</button>
    </>
  );

  const user = session.data.user;
  if (!user) return (
    <>
      <h3>Start with a Buyer account</h3>
      <p>Sign in to apply or view your latest application and feedback.</p>
      <Link className={ui.primaryAction} href={login}>Sign in to apply</Link>
      <Link href="/register?returnTo=%2Fbecome-a-seller">Create an account</Link>
    </>
  );
  if (user.role === "Admin") return <p>Only Buyers can apply. You’re signed in as an Admin.</p>;
  return <ApplicantPanel key={user.id} user={user} />;
}

export function SellerApplication() {
  return (
    <section className={styles.section} aria-labelledby="application-title" id="application" tabIndex={-1}>
      <div className={`${ui.section} ${styles.layout}`}>
        <div className={styles.intro}>
          <SectionHeading label="For creators" id="application-title">Seller application</SectionHeading>
          <p>Tell us about your store. Only an admin can approve Seller access.</p>
          <p>Check your status and feedback here. After approval, sign in again to access your Seller dashboard.</p>
        </div>
        <div className={`${ui.card} ${styles.panel}`}>
          <ApplicationContent />
        </div>
      </div>
    </section>
  );
}
