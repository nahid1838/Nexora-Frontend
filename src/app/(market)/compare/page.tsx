import { Comparison } from "@/features/selections/Comparison";

export const metadata = { title: "Compare products | Nexora" };

export default function ComparePage() {
  return (
    <main className="min-h-[65vh] bg-[#f7f7f8] px-4 py-10 text-zinc-950 sm:px-8">
      <Comparison />
    </main>
  );
}
