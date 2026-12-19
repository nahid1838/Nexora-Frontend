import Link from "next/link";
import styles from "./PageBanner.module.css";

type PageBannerProps = {
  label: string;
  title: string;
  description: string;
};

export function PageBanner({ label, title, description }: PageBannerProps) {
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
      </div>
    </div>
  );
}
