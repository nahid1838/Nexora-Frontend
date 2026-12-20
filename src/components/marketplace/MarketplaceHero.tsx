import Image from "next/image";
import ui from "@/components/ui/public.module.css";
import styles from "./Discovery.module.css";

export function MarketplaceHero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={ui.label}>Nexora marketplace</p>
          <h1 id="hero-title">Digital assets for<br />your next <span>project.</span></h1>
          <p className={styles.description}>
            Discover website templates, UI kits, code, illustrations and e-books from independent creators.
          </p>
          <a className={ui.primaryAction} href="#discover">
            Explore Products <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className={styles.visual}>
          <Image src="/marketplace-desk.webp" alt="" width={1536} height={1024}
            sizes="(max-width: 760px) 100vw, (max-width: 1440px) 56vw, 810px" preload />
        </div>
      </div>
    </section>
  );
}
