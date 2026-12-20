"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { loadSession, sessionKey } from "@/lib/auth/session";
import { saveStoreName } from "@/features/sellers/storeNameDraft";
import styles from "./SellerCta.module.css";

const application = "/become-a-seller#application";

export function StoreNameForm() {
  const router = useRouter();
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false });
  const user = session.data?.user;
  if (user?.role === "Seller") {
    return <Link className={styles.action} href="/dashboard/seller" prefetch={false}>Seller dashboard →</Link>;
  }
  if (user?.role === "Admin") {
    return <Link className={styles.action} href="/become-a-seller">Explore seller benefits →</Link>;
  }

  return (
    <form className={styles.form} action={application} onSubmit={event => {
      event.preventDefault();
      const input = event.currentTarget.querySelector("input");
      if (input) saveStoreName(input.value, user?.id);
      router.push(application);
    }}>
      <label htmlFor="store-idea">Store name</label>
      <div className={styles.controls}>
        <input id="store-idea" placeholder="Enter your store name" required maxLength={80}
          pattern=".*\S.*" title="Enter a store name with at least one non-space character" />
        <button className={styles.action} type="submit">Apply now <span aria-hidden="true">↗</span></button>
      </div>
    </form>
  );
}
