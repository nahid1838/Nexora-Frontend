import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import ui from "@/components/ui/public.module.css";
import { ApiError } from "@/lib/api/client";
import { submitApplication, type Application } from "./application-api";
import { takeStoreName } from "./storeNameDraft";
import styles from "./application.module.css";

type Props = {
  userId: string;
  previousName?: string;
  login: string;
  onSuccess: (application: Application) => void;
  onConflict: () => void;
};

export function ApplicationForm({ userId, previousName, login, onSuccess, onConflict }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const fields = error?.fields;
  const name = useRef<HTMLInputElement>(null);
  const description = useRef<HTMLTextAreaElement>(null);
  const draftKey = "seller-draft-" + userId;

  // Keep any description saved after a session expiry, but prefer the new homepage name.
  useEffect(() => {
    if (!name.current || !description.current) return;
    const storeName = takeStoreName(userId);
    if (storeName) name.current.value = storeName;
    try {
      const saved = sessionStorage.getItem(draftKey);
      if (!saved) return;
      const draft = JSON.parse(saved);
      if (!storeName) name.current.value = draft.storeName;
      description.current.value = draft.description;
      sessionStorage.removeItem(draftKey);
    } catch {
      // Storage can be disabled. The form still works without it.
    }
  }, [draftKey, userId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const input = {
      storeName: String(values.get("storeName")).trim(),
      description: String(values.get("description")).trim(),
      contact: String(values.get("contact")).trim(),
    };
    setBusy(true);
    setError(null);
    try {
      const result = await submitApplication(userId, input);
      onSuccess(result);
      document.getElementById("application")?.focus();
    } catch (cause) {
      const failure = cause instanceof ApiError ? cause : new ApiError(0, "UNKNOWN", "Unable to submit.");
      setError(failure);
      if (failure.status === 409) onConflict();
      if (failure.status === 401) {
        try {
          sessionStorage.setItem(draftKey, JSON.stringify({ storeName: input.storeName, description: input.description }));
        } catch {
          // A private browsing window may block storage.
        }
      }
      const firstInvalid = Object.keys(failure.fields ?? {})[0];
      if (firstInvalid) {
        const field = form.elements.namedItem(firstInvalid);
        if (field instanceof HTMLElement) field.focus();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={styles.form}>
      <label htmlFor="storeName">Store name</label>
      <input id="storeName" name="storeName" ref={name} defaultValue={previousName}
        required maxLength={80} aria-invalid={!!fields?.storeName} aria-describedby="storeName-help" />
      <small id="storeName-help">{fields?.storeName}</small>

      <label htmlFor="description">Store description</label>
      <textarea id="description" name="description" ref={description} rows={4} required maxLength={1500}
        placeholder="What will you create, and who is it for?"
        aria-invalid={!!fields?.description} aria-describedby="description-help" />
      <small id="description-help">{fields?.description || "Up to 1,500 characters."}</small>

      <label htmlFor="contact">Email or phone number</label>
      <input id="contact" name="contact" required maxLength={254}
        aria-invalid={!!fields?.contact} aria-describedby="contact-help" />
      <small id="contact-help">{fields?.contact || "Private. Only used to contact you about your application."}</small>

      {error && <p role="alert">{error.status === 401
        ? "Your session changed. Sign in again and re-enter your contact details."
        : error.message}</p>}
      {error?.status === 401 ? <Link className={ui.primaryAction} href={login}>Sign in again</Link> : (
        <button className={ui.primaryAction} type="submit" disabled={busy}>
          {busy ? "Submitting…" : previousName ? "Submit revised application" : "Submit application"}
        </button>
      )}
    </form>
  );
}
