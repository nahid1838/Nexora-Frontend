import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { SignOut } from "@/features/auth/SignOut";

type Props = { searchParams: Promise<{ reason?: string }> };

async function Message({ searchParams }: Props) {
  const unavailable = (await searchParams).reason === "unavailable";
  return (
    <>
      <h1 className="mt-8 text-3xl font-bold tracking-tight">
        {unavailable ? "We couldn’t check your session" : "Access restricted"}
      </h1>
      <p className="mt-3 text-zinc-300">
        {unavailable ? "Please try again shortly." : "Your account doesn’t have permission to view this page."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="rounded-xl bg-[#c11622] px-5 py-3 font-semibold text-white">Back to home</Link>
        {unavailable ? <Link href="/dashboard" className="px-4 py-3 underline">Retry</Link> : <SignOut />}
      </div>
    </>
  );
}

export default function Unauthorized(props: Props) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#0b0b0d] px-6 text-center text-white">
      <section className="max-w-md">
        <Logo surface="dark" />
        <Suspense fallback={null}><Message {...props} /></Suspense>
      </section>
    </main>
  );
}
