import Image from "next/image";

type LogoProps = {
  surface?: "light" | "dark";
  compact?: boolean;
};

export function Logo({ surface = "light", compact = false }: LogoProps) {
  const mark = (
    <Image
      src="/brand/nexora-mark.svg"
      width={compact ? 36 : 64}
      height={compact ? 36 : 64}
      alt={compact ? "Nexora" : ""}
    />
  );

  if (compact) return mark;

  return (
    <span className={`inline-flex items-center gap-3 ${surface === "dark" ? "text-white" : "text-[#151517]"}`}>
      {mark}
      <span className="flex flex-col border-l border-current/30 pl-3 text-left">
        <span className="text-4xl font-extrabold tracking-tight">Nexora</span>
        <span className="text-xs font-medium">Discover. Create. Elevate.</span>
      </span>
    </span>
  );
}
