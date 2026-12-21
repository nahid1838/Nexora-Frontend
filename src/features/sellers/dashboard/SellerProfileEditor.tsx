"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Save, Store, UserRound } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { Button } from "@/components/ui/button";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders, sessionKey, type Member } from "@/lib/auth/session";
import { publishImage } from "../products/api";
import { validateFile } from "../products/listing-form";
import { SellerCard } from "./SellerCard";

type Profile = Member & {
  email: string;
  phone?: string;
  bio?: string;
  store: { name: string; description: string };
};

const field = "mt-2 block w-full rounded-xl border border-white/15 bg-[#26262b] p-3 text-base font-normal focus:border-[#ff858a]";
const profileKey = (id: string) => ["seller", "profile", id];

export function SellerProfileEditor({ memberId }: { memberId: string }) {
  const query = useQuery({
    queryKey: profileKey(memberId),
    queryFn: async ({ signal }) => {
      const headers = await memberHeaders(memberId);
      const response = await browserApi.get<ApiResult<Profile>>("/me/seller", { headers, signal });
      return response.data.data;
    },
    retry: false, gcTime: 0, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  if (query.isPending) return <SellerCard role="status" className="motion-safe:animate-pulse">Loading seller profile…</SellerCard>;
  if (query.isError) return (
    <SellerCard role="alert">Couldn’t load your profile. <Button onClick={() => query.refetch()}>Try again</Button></SellerCard>
  );
  return <ProfileForm key={memberId} profile={query.data} />;
}

function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const cache = useQueryClient();
  const reduced = useReducedMotion();
  const [store, setStore] = useState(profile.store);
  const [photo, setPhoto] = useState<File>();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const published = useRef(new WeakMap<File, string>());

  function reset(data: Profile) {
    setStore(data.store);
    setPhoto(undefined);
    setError("");
    setSaved(false);
    setVersion(value => value + 1);
  }

  function choosePhoto(file?: File) {
    if (!file) return;
    try {
      validateFile(file, "image");
      setPhoto(file);
      setError("");
    } catch (cause) {
      setPhoto(undefined);
      setError(cause instanceof Error ? cause.message : "Choose another image.");
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const read = (key: string) => String(form.get(key) ?? "").trim();
    if (!read("name") || !store.name.trim() || !store.description.trim()) {
      setError("Enter a display name, store name and store description.");
      return;
    }
    setBusy(true);
    setSaved(false);
    setError("");
    try {
      let image;
      if (photo) {
        image = published.current.get(photo) ?? await publishImage(profile.id, photo);
        published.current.set(photo, image);
      }
      const headers = await memberHeaders(profile.id);
      const response = await browserApi.patch<ApiResult<Profile>>("/me/seller", {
        name: read("name"), phone: read("phone") || null, bio: read("bio") || null, store, image,
      }, { headers });
      const updated = response.data.data;
      cache.setQueryData(profileKey(profile.id), updated);
      reset(updated);
      setSaved(true);
      void cache.invalidateQueries({ queryKey: sessionKey });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn’t save your profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.form onSubmit={save} onChange={() => setSaved(false)}
      initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <fieldset key={version} disabled={busy} className="grid min-w-0 items-start gap-5 lg:grid-cols-[1fr_1.6fr]">
        <legend className="sr-only">Edit seller profile</legend>
        <SellerCard className="overflow-hidden p-0!">
          <div className="h-28 bg-linear-to-br from-[#e32231] via-[#8b1123] to-[#2e101b]">
            <div className="h-full bg-[repeating-radial-gradient(circle_at_100%_0%,transparent_0_12px,#ffffff24_13px_14px)] p-5 text-sm font-semibold">
              Store preview
            </div>
          </div>
          <div className="-mt-11 space-y-4 px-5 pb-6 wrap-anywhere">
            {photo ? (
              // Local files stay in the browser until Save changes.
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="Selected profile photo" className="size-24 rounded-full object-cover ring-4 ring-[#1c1c20]"
                ref={node => {
                  if (!node) return;
                  const url = URL.createObjectURL(photo);
                  node.src = url;
                  return () => URL.revokeObjectURL(url);
                }} />
            ) : <UserAvatar name={store.name} image={profile.image} size={96} className="size-24 bg-[#39171e] text-2xl font-bold text-[#ffb1b4] ring-4 ring-[#1c1c20]" />}
            <h2 className="text-xl font-bold">{store.name || "Store name"}</h2>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">{store.description}</p>
            <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-semibold hover:bg-white/15 focus-within:ring-2 focus-within:ring-[#ff858a]">
              <Camera size={17} />Change photo
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
                onChange={event => { choosePhoto(event.target.files?.[0]); event.target.value = ""; }} />
            </label>
            {photo && <Button type="button" variant="ghost" onClick={() => setPhoto(undefined)}>Undo photo change</Button>}
            <p className="text-xs text-[#b4b4be]">Public profile photo · JPEG, PNG or WebP up to 2 MiB</p>
          </div>
        </SellerCard>
        <div className="min-w-0 space-y-5 text-sm font-medium">
          <SellerCard className="grid gap-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Store className="text-[#ff858a]" />Public store</h2>
            <label>Store name<input className={field} required maxLength={80} value={store.name}
              onChange={event => setStore({ ...store, name: event.target.value })} /></label>
            <label>Store description<textarea className={field} required rows={4} maxLength={1500} value={store.description}
              onChange={event => setStore({ ...store, description: event.target.value })} /></label>
          </SellerCard>
          <SellerCard className="grid gap-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><UserRound className="text-[#ff858a]" />Account details</h2>
            <label>Display name<input className={field} name="name" required maxLength={100} defaultValue={profile.name} /></label>
            <label>Email (read-only)<input className={field + " text-zinc-400"} readOnly value={profile.email} /></label>
            <label>Phone (optional)<input className={field} name="phone" type="tel" maxLength={20} defaultValue={profile.phone}
              pattern="[+]?[0-9][0-9 \(\)\-]{5,18}[0-9]" title="Enter 7–20 characters starting and ending with a digit, with an optional leading +." /></label>
            <label>Bio (optional)<textarea className={field} rows={3} maxLength={500} name="bio" defaultValue={profile.bio} /></label>
            <p className="text-xs text-[#b4b4be]">Email, phone and bio stay off your public store page.</p>
          </SellerCard>
          {error && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-red-200 wrap-anywhere">{error}</p>}
          {saved && <p role="status">Profile saved.</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit"><Save />{busy ? "Saving…" : "Save changes"}</Button>
            <Button type="button" variant="secondary" onClick={() => reset(profile)}>Discard changes</Button>
          </div>
        </div>
      </fieldset>
    </motion.form>
  );
}
