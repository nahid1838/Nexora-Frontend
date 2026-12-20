import { cacheLife } from "next/cache";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import styles from "./footer.module.css";

export async function Footer() {
  "use cache";
  // Refresh the year without making every public page render on each request.
  cacheLife("hours");
  const year = new Date().getUTCFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          <div className={styles.brand}>
            <Link href="/" aria-label="Nexora home">
              <Logo surface="dark" />
            </Link>
            <p>
              A digital marketplace for templates, illustrations and tools
              made by independent creators.
            </p>
          </div>

          <nav aria-labelledby="footer-links">
            <h2 id="footer-links">Quick links</h2>
            <Link href="/">Home</Link>
            <Link href="/explore">Explore Products</Link>
            <Link href="/about">About Nexora</Link>
            <Link href="/become-a-seller">Become a Seller</Link>
          </nav>

          <nav aria-labelledby="footer-legal">
            <h2 id="footer-legal">Legal</h2>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms and Conditions</Link>
          </nav>

          <div className={styles.support}>
            <h2>Support</h2>
            <p>Find answers about signing in and accessing your account.</p>
            <Link href="/contact">
              Contact &amp; help
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                <path d="M3 10h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>

        <div className={styles.bottom}>
          <small>{`© ${year} Nexora. All rights reserved.`}</small>
          <a href="#market-top">
            Back to top
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M10 17V3m-6 6 6-6 6 6" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
