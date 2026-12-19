import { Logo } from "@/components/brand/Logo";

export default function Home() {
  return (
    <main className="grid min-h-[var(--page-height)] place-items-center bg-[#0B0B0D] px-6 text-center text-white">
      <div>
        <h1><Logo surface="dark" /></h1>
        <p className="mt-5 text-sm text-zinc-300">Digital marketplace coming soon</p>
      </div>
    </main>
  );
}
