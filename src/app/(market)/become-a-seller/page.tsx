import type { Metadata } from "next";
import Link from "next/link";
import { CreatorArtwork } from "./CreatorArtwork";
import styles from "./seller.module.css";

const description =
  "Get ready to sell your templates, illustrations and other digital products on Nexora.";

export const metadata: Metadata = {
  title: "Become a Seller | Nexora",
  description,
};

const benefits = [
  "Showcase approved products on your public store page.",
  "Manage listings and read feedback from verified buyers.",
  "Track sales, commissions and earnings in your dashboard.",
];

const steps = [
  {
    title: "Check your account",
    text: "You’ll need an active Buyer account to apply. If you’re new to Nexora, you’ll get the Buyer role when you register.",
  },
  {
    title: "Introduce your store",
    text: "Choose a store name and describe what you plan to sell. Include an email address or phone number for private contact.",
  },
  {
    title: "Get admin approval",
    text: "Your application will stay pending until an admin reviews it. Approval unlocks Seller access. If rejected, you can revise your details and apply again.",
  },
];

export default function BecomeASellerPage() {
  return (
    <main className={styles.page}>
      <div className={styles.banner}>
        <div className={styles.hero}>
          <div className={styles.intro}>
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <Link href="/">Home</Link>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="m6 3 5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
              <span aria-current="page">Become a Seller</span>
            </nav>
            <h1>Become a Seller</h1>
            <p>{description}</p>
            <div className={styles.actions}>
              <a href="#how-to-apply">
                See how to apply
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 4v16m-7-7 7 7 7-7" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <span>Applications are not open yet.</span>
            </div>
          </div>
          <CreatorArtwork />
        </div>
      </div>

      <section className={styles.benefits} aria-labelledby="benefits-title">
        <div>
          <p className={styles.label}>Seller benefits</p>
          <h2 id="benefits-title">Your own digital storefront.</h2>
          <ul>
            {benefits.map(benefit => (
              <li key={benefit}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="12" fill="#ffeded" />
                  <path d="m7 12 3.5 3.5L17 9" fill="none" stroke="#bf1420"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {benefit}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.split}>
          <h3>How each verified sale is split</h3>
          <dl>
            <div>
              <dt>Seller share</dt>
              <dd>90%</dd>
            </div>
            <div>
              <dt>Platform commission</dt>
              <dd>10%</dd>
            </div>
          </dl>
          <div className={styles.bar} aria-hidden="true" />
        </div>
      </section>

      <section className={styles.process} aria-labelledby="how-to-apply">
        <h2 id="how-to-apply" tabIndex={-1}>How to apply</h2>
        <p>Here’s what to expect when applications open.</p>
        <ol>
          {steps.map(({ title, text }, index) => (
            <li key={title}>
              <span aria-hidden="true">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
