import { Suspense, type ReactNode } from "react";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import type { Member } from "@/lib/auth/session";

type Props = { children: ReactNode; path: string; role?: Member["role"] };

async function Boundary({ children, path, role }: Props) {
  await requireMember(path, role);
  return children;
}

// Layouts handle navigation. Pages with private data must also check access before loading it.
export function ProtectedLayout(props: Props) {
  return (
    <Suspense fallback={<AccessLoading />}>
      <Boundary {...props} />
    </Suspense>
  );
}
