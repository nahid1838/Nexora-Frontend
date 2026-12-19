import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/marketplace/PageBanner";
import styles from "./privacy.module.css";

const description =
  "Learn what Nexora stores when you create an account, sign in and use your profile.";

export const metadata: Metadata = {
  title: "Privacy Policy | Nexora",
  description,
};

const sections = [
  {
    id: "account",
    title: "Account and profile",
    content: (
      <>
        <p>
          When you register with email, we collect your name, email address,
          profile image link and password. We use your email to identify your
          account and your name and image to display your profile.
        </p>
        <p>
          We store a password hash, which lets us check your password without
          saving the original text. We use MongoDB Atlas to store account,
          profile and session records. Your profile can also include a phone
          number and a short bio if you provide them.
        </p>
      </>
    ),
  },
  {
    id: "google",
    title: "Google sign-in",
    content: (
      <p>
        If you choose Continue with Google, Google confirms your identity and
        shares your account ID, email address, name and available profile image
        with Nexora. We use these details to recognize your account. We may also
        store sign-in tokens issued by Google. Your Google password stays with
        Google.
      </p>
    ),
  },
  {
    id: "sessions",
    title: "Cookies and sessions",
    content: (
      <>
        <p>
          We use a cookie to keep you signed in. It connects your browser to a
          session on our server. Sessions expire after seven days and can renew
          as you use Nexora. Signing out ends the current session and leaves
          your account intact.
        </p>
        <p>
          Your browser temporarily stores a sign-in confirmation for the
          current tab. It also saves the time you sign out so other open tabs
          can respond. We keep short-lived access tokens in memory while you
          use the site.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Access and security",
    content: (
      <>
        <p>
          We use your account role and status to decide which dashboard and
          actions you can access. When an admin changes your role or status,
          we record who made the change and when, and end your active sessions.
        </p>
        <p>
          We use IP addresses to limit repeated requests. Session records can
          also include your IP address and information about your browser.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Retention and contact",
    content: (
      <p>
        We haven’t finalized how long we keep account and session records or
        how to request a copy or deletion of your data. A dedicated privacy
        contact is also pending. Check our <Link href="/contact">Contact page</Link>{" "}
        for currently available support options.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className={styles.page}>
      <PageBanner label="Privacy Policy" title="Privacy Policy" description={description} />
      <div className={styles.content}>
        <nav className={styles.contents} aria-label="On this page">
          <p>On this page</p>
          <ol>
            {sections.map(({ id, title }, index) => (
              <li key={id}>
                <a href={`#${id}`}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={styles.policy}>
          <p className={styles.notice}>
            <strong>Draft for review</strong>
            The site operator’s details, retention periods and privacy request
            process still need confirmation.
          </p>
          {sections.map(({ id, title, content }) => (
            <section key={id}>
              <h2 id={id} tabIndex={-1}>{title}</h2>
              {content}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
