import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Account } from "./Account";

// Shared sign-in confirmation until each role's dashboard is built.
export function AccessPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#0b0b0d] px-5 text-center text-white">
      <div>
        <Link href="/"><Logo surface="dark" /></Link>
        <h1 className="mt-8 text-2xl font-semibold">You’re signed in</h1>
        <Account />
        <Link href="/" className="mt-6 inline-block text-sm text-zinc-300 underline underline-offset-4">Back to home</Link>
      </div>
    </main>
  );
}
