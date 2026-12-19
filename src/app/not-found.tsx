import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FeedbackPage } from "@/components/feedback/FeedbackPage";
import styles from "@/components/feedback/feedback.module.css";
import ui from "@/components/ui/public.module.css";

export default function NotFound() {
  return (
    <FeedbackPage
      artwork={
        <div className={styles.code}>
          4<span><Logo compact /></span>4
        </div>
      }
      title="Page not found"
      message="This page may have moved, or the address may be incorrect. Check the link or head back to Nexora."
    >
      <Link href="/" className={ui.primaryAction}>Back to home</Link>
      <Link href="/contact">Contact &amp; help</Link>
    </FeedbackPage>
  );
}
