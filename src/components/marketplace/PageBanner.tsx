import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./PageBanner.module.css";

type PageBannerProps = {
  label: string;
  title: string;
  description: string;
  children?: ReactNode;
};

export function PageBanner({ label, title, description, children }: PageBannerProps) {
  return (
    <div className={styles.banner}>
      <div className={styles.inner}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{label}</span>
        </nav>
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
    </div>
  );
}
