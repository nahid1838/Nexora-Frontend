"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, LockKeyhole, Pencil, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { browserApi } from "@/lib/api/browser";
import { memberHeaders, sessionKey } from "@/lib/auth/session";
import { publishImage } from "@/features/sellers/products/api";
import { validateFile } from "@/features/sellers/products/listing-form";

type Profile = {
  name: string;
  email: string;
  phone: string | null;
  bio: string | null;
  image: string | null;
};

type Props = { memberId: string; account: Profile };

const input = "mt-2 block w-full rounded-xl border border-zinc-300 bg-white px-3 py-3 text-base font-normal focus:border-red-600";

export function BuyerProfileEditor({ memberId, account }: Props) {
  const router = useRouter();
  const cache = useQueryClient();
  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState<File>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const uploads = useRef(new WeakMap<File, string>());

  function toggle(next: boolean) {
    if (busy) return;
    setOpen(next);
    setSaved(false);
    setPhoto(undefined);
    setError("");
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
    const name = read("name");
    const phone = read("phone") || null;
    const bio = read("bio") || null;

    if (!name) return setError("Enter your display name.");
    if (phone && !/^\+?[0-9][0-9 ()-]{5,18}[0-9]$/.test(phone)) {
      return setError("Enter a phone number with 7–20 characters. You can include a leading +, spaces, parentheses and hyphens.");
    }

    setError("");
    setBusy(true);
    try {
      // Only upload a new photo on save. Reuse it if the profile request needs a retry.
      let image;
      if (photo) {
        image = uploads.current.get(photo) ?? await publishImage(memberId, photo);
        uploads.current.set(photo, image);
      }
      const headers = await memberHeaders(memberId);
      await browserApi.patch("/me", { name, phone, bio, image }, { headers });

      // Refresh account details, completion progress and the shared navigation avatar.
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["buyer", "account", memberId] }),
        cache.invalidateQueries({ queryKey: sessionKey }),
      ]);
      router.refresh();
      setOpen(false);
      setPhoto(undefined);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn’t save your changes.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {saved && <span role="status" className="text-sm font-medium">Profile saved.</span>}
      <Sheet open={open} onOpenChange={toggle}>
        <SheetTrigger asChild><Button><Pencil />Edit profile</Button></SheetTrigger>
        <SheetContent className="bg-white p-5 text-zinc-950 sm:p-7 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-red-700">
          <SheetTitle className="pr-12 text-2xl font-bold tracking-tight">Edit profile</SheetTitle>
          <SheetDescription className="mt-2 text-sm text-zinc-600">
            Update your photo and account details. Phone and bio are optional.
          </SheetDescription>
          <form className="mt-6" onSubmit={save}>
            <fieldset disabled={busy} className="grid min-w-0 gap-5 text-sm font-semibold">
              <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-zinc-100 p-4">
                {photo ? (
                  // The preview stays local until Save changes.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt="New profile preview" className="size-20 rounded-full object-cover" ref={node => {
                    if (!node) return;
                    const url = URL.createObjectURL(photo);
                    node.src = url;
                    return () => URL.revokeObjectURL(url);
                  }} />
                ) : (
                  <UserAvatar name={account.name} image={account.image} size={80}
                    className="size-20 bg-red-100 text-xl font-bold text-red-800" />
                )}
                <div className="min-w-0 space-y-2">
                  <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 shadow-sm focus-within:ring-2 focus-within:ring-red-700">
                    <Camera size={17} />Change photo
                    <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp"
                      onChange={event => { choosePhoto(event.target.files?.[0]); event.target.value = ""; }} />
                  </label>
                  {photo && <button type="button" className="cursor-pointer text-red-700 underline" onClick={() => setPhoto(undefined)}>Undo photo change</button>}
                </div>
                <p className="text-xs font-normal text-zinc-600">JPEG, PNG or WebP · Up to 2 MiB. Your photo is publicly hosted.</p>
              </div>
              <label>Display name
                <input className={input} name="name" autoComplete="name" required maxLength={100} defaultValue={account.name} />
              </label>
              <label><span className="flex items-center gap-2"><LockKeyhole size={15} />Sign-in email (read-only)</span>
                <input className={input + " bg-zinc-100! text-zinc-600"} readOnly value={account.email} />
              </label>
              <label>Phone
                <input className={input} type="tel" name="phone" autoComplete="tel" maxLength={20} defaultValue={account.phone ?? ""} />
              </label>
              <label>Bio
                <textarea className={input} rows={4} name="bio" maxLength={500} defaultValue={account.bio ?? ""} />
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800 wrap-anywhere">{error}</p>}
              <div className="flex flex-wrap gap-2">
                <Button type="submit"><Save />{busy ? "Saving…" : "Save changes"}</Button>
                <SheetClose asChild><Button type="button" variant="ghost" className="text-zinc-800 hover:bg-zinc-100">Cancel</Button></SheetClose>
              </div>
            </fieldset>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
