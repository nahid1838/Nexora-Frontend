"use client";

import Link from "next/link";
import { FeedbackPage } from "@/components/feedback/FeedbackPage";
import ui from "@/components/ui/public.module.css";

export default function MarketError({ retry }: { retry: () => void }) {
  return (
    <FeedbackPage
      announceError
      artwork={
        <svg width="72" height="72" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3">
          <circle cx="24" cy="24" r="20" />
          <path d="M24 14v12m0 7v1" strokeLinecap="round" />
        </svg>
      }
      title="We couldn’t load this page"
      message="Try again, or return to the homepage and come back later."
    >
      <button type="button" className={ui.primaryAction} onClick={() => retry()}>Try again</button>
      <Link href="/">Back to home</Link>
    </FeedbackPage>
  );
}
