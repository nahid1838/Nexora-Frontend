import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FeedbackPage } from "@/components/feedback/FeedbackPage";
import { LoadingState } from "@/components/feedback/LoadingState";
import ui from "@/components/ui/public.module.css";
import { SignOut } from "@/features/auth/SignOut";

type Props = { searchParams: Promise<{ reason?: string }> };

async function Message({ searchParams }: Props) {
  const unavailable = (await searchParams).reason === "unavailable";
  return (
    <FeedbackPage
      artwork={<Logo surface="dark" />}
      title={unavailable ? "We couldn’t check your session" : "Access restricted"}
      message={unavailable ? "Please try again shortly." : "Your account doesn’t have permission to view this page."}
    >
      <Link href="/" className={ui.primaryAction}>Back to home</Link>
      {unavailable ? <Link href="/dashboard" prefetch={false}>Retry</Link> : <SignOut />}
    </FeedbackPage>
  );
}

export default function Unauthorized(props: Props) {
  return (
    <Suspense fallback={<main><LoadingState label="Checking access…" /></main>}>
      <Message {...props} />
    </Suspense>
  );
}
