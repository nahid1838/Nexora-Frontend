"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadSession, sessionKey } from "@/lib/auth/session";
import { cartKey, changeCart } from "./api";

export function AddToCart({ id, memberId }: { id: string; memberId?: string }) {
  const router = useRouter();
  const cache = useQueryClient();
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false, enabled: !memberId });
  const user = session.data?.user;
  const buyerId = memberId ?? (user?.role === "Buyer" ? user.id : undefined);
  const add = useMutation({
    mutationFn: (buyer: string) => changeCart(buyer, id, "put"),
    onSuccess: async (_, buyer) => {
      await cache.invalidateQueries({ queryKey: cartKey(buyer) });
      router.push("/cart");
    },
  });

  if (!buyerId) return <Link prefetch={false} href={"/purchase/cart/" + id}>Add to Cart</Link>;

  return (
    <div className={memberId ? "mb-3" : ""}>
      <Button className="min-h-12 w-full rounded-xl px-2" variant={memberId ? "default" : "secondary"}
        disabled={add.isPending} onClick={() => add.mutate(buyerId)}>
        <ShoppingCart />{add.isPending ? "Adding…" : "Add to Cart"}
      </Button>
      {add.isError && <p role="alert" className="mt-2 text-sm text-red-700">{add.error.message}</p>}
    </div>
  );
}
