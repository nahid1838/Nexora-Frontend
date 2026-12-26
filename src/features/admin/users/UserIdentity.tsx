import { UserAvatar } from "@/components/ui/UserAvatar";
import { cn } from "@/lib/utils";
import { roleTone } from "../ui";
import type { User } from "./usersApi";

type Props = { user: User; self: boolean; className?: string };

export function UserIdentity({ user, self, className }: Props) {
  return (
    <div className={cn("flex items-center gap-3 wrap-anywhere", className)}>
      <UserAvatar name={user.name} image={user.image} roleColor={user.role} size={44}
        className={cn("size-[2.65rem] shrink-0 font-bold uppercase", roleTone(user.role))} />
      <div className="min-w-0">
        <strong className="block font-[650]">{user.name}{self && <small> (you)</small>}</strong>
        <span className="block text-[0.81rem] text-muted">{user.email}</span>
      </div>
    </div>
  );
}

export function joined(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
