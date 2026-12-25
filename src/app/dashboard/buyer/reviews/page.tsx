import { Suspense } from "react";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { ReviewList } from "@/features/reviews/ReviewList";
import { requireMember } from "@/lib/auth/guard";

export const metadata = { title: "My reviews | Nexora" };

async function Reviews() {
  const member = await requireMember("/dashboard/buyer/reviews", "Buyer");
  return (
    <>
      <header className="rounded-3xl bg-zinc-950 bg-[radial-gradient(ellipse_at_right,#8c1326,transparent_70%)] p-7 text-white">
        <h1 className="text-3xl font-extrabold tracking-tight">My reviews</h1>
        <p className="mt-2 text-sm text-zinc-200">Manage the feedback you’ve shared on your purchases.</p>
      </header>
      <ReviewList memberId={member.id} />
    </>
  );
}

export default function Page() {
  return <Suspense fallback={<AccessLoading />}><Reviews /></Suspense>;
}
