import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageBanner } from "@/components/marketplace/PageBanner";
import styles from "./contact.module.css";

const description =
  "Check support availability and get help with sign-in, registration and account access.";

export const metadata: Metadata = {
  title: "Contact Nexora | Account help",
  description,
};

const questions = [
  {
    title: "Why can’t I sign in?",
    answer: (
      <>
        Go to <Link href="/login">Sign in</Link> and use the same method you used
        to join. If you signed up with Google, choose Continue with Google and
        select the same Google account. If you used a password, check your email
        address and Caps Lock.
      </>
    ),
  },
  {
    title: "What do I need to create an account?",
    answer: (
      <>
        To <Link href="/register">register with email</Link>, enter your name,
        email address and an HTTPS link to your profile image. Choose a password
        with at least six characters, including uppercase and lowercase letters.
      </>
    ),
  },
  {
    title: "Why does a page say “Access restricted”?",
    answer: (
      <>
        Some pages are reserved for buyers, sellers or admins. If you’re signed in,
        open <Link href="/dashboard" prefetch={false}>your dashboard</Link> to reach
        the area for your role. If your role recently changed, sign in again.
      </>
    ),
  },
  {
    title: "What should I save if something goes wrong?",
    answer: (
      <>
        Note the page, what you tried, the error message and your browser.
        Keep those details for when support opens. Remove personal information
        from screenshots and never share passwords, payment details or sign-in codes.
      </>
    ),
  },
];

export default function ContactPage() {
  return (
    <main className={styles.page}>
      <PageBanner label="Contact" title="Contact Nexora" description={description} />
      <div className={styles.content}>
        <section className={styles.support} aria-labelledby="support-title">
          <Image src="/contact/envelope.svg" alt="" width={480} height={184} unoptimized />
          <div>
            <h2 id="support-title">Direct support</h2>
            <p>
              Email and phone support aren’t available yet. We’ll list our contact
              details here when these channels open.
            </p>
          </div>
        </section>

        <section className={styles.help} aria-labelledby="help-title">
          <p className={styles.label}>Quick answers</p>
          <h2 id="help-title">Account help</h2>
          {questions.map(({ title, answer }, index) => (
            <details key={title} open={index === 0}>
              <summary>{title}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      </div>
    </main>
  );
}
