"use client";

import { useQuery } from "@tanstack/react-query";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { cn } from "@/lib/utils";
import { roleTone } from "../ui";
import { getUser } from "../users/usersApi";
import { inspectApplication } from "./reviewApi";

// Application responses do not include the applicant's profile image, so the
// avatar is resolved through the existing admin user detail endpoint.
const avatarClass = "size-[2.875rem] shrink-0 text-[0.95rem] font-bold uppercase";

type AvatarProps = {
  memberId: string;
  buyerId?: string;
  storeName: string;
};

export function ApplicantAvatar({ memberId, buyerId, storeName }: AvatarProps) {
  const query = useQuery({
    queryKey: ["admin", "user", memberId, buyerId],
    queryFn: () => {
      if (!buyerId) throw new Error("Applicant ID is required.");
      return getUser(memberId, buyerId);
    },
    enabled: Boolean(buyerId),
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const user = query.data;

  return (
    <UserAvatar name={user?.name ?? storeName} image={user?.image} size={46}
      className={cn(avatarClass, roleTone("Seller"))} />
  );
}

type RowAvatarProps = {
  memberId: string;
  applicationId: string;
  storeName: string;
};

export function ApplicationApplicant({ memberId, applicationId, storeName }: RowAvatarProps) {
  const detail = useQuery({
    queryKey: ["admin", "application-avatar", memberId, applicationId],
    queryFn: ({ signal }) => inspectApplication(memberId, applicationId, signal),
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <ApplicantAvatar memberId={memberId} buyerId={detail.data?.buyerId} storeName={storeName} />
  );
}
