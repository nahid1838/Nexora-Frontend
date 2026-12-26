"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import shell from "../admin.module.css";
import { AdminIcon } from "../AdminIcon";
import selectStyles from "../select.module.css";
import {
  alertBox, dangerButton, dialogActions, dialogCloseButton, dialogSection, infoBox, primaryButton,
  selectControl, selectIdle, softButton,
} from "../ui";
import { UserIdentity, joined } from "./UserIdentity";
import { editAccess, getUser, roles, type AccessEdit, type Role } from "./usersApi";

type Props = {
  memberId: string;
  userId: string;
  close: () => void;
  onSaved: (message: string) => void;
};

const dialogPanel = "m-auto max-h-[90dvh] w-[min(32rem,94vw)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-[0.9rem] text-ink shadow-[0_28px_80px_#08092259] backdrop:bg-[#090b2699] backdrop:backdrop-blur-[4px] motion-safe:open:animate-enter";
const iconTile = "grid size-9 shrink-0 place-items-center rounded-xl bg-soft text-accent";
const sectionTitle = "text-[0.95rem] font-bold tracking-[-0.02em]";
const fieldLabel = "text-[0.74rem] font-medium text-muted";
const fieldValue = "mt-1 text-[0.9rem] leading-relaxed font-medium wrap-anywhere";

function SectionHeading({ id, icon, title }: { id: string; icon: "user" | "shield"; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className={iconTile}><AdminIcon name={icon} /></span>
      <h3 id={id} className={sectionTitle}>{title}</h3>
    </div>
  );
}

export function UserDialog({ memberId, userId, close, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [role, setRole] = useState<Role>();
  const [edit, setEdit] = useState<AccessEdit>();
  const self = userId === memberId;
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "user", memberId, userId],
    queryFn: () => getUser(memberId, userId),
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const user = query.data;
  const save = useMutation({
    mutationFn: (change: AccessEdit) => editAccess(memberId, userId, change),
    onSuccess: (_, change) => {
      if (self) {
        // The server has revoked this Admin's session too.
        cache.clear();
        localStorage.setItem("nexora-logout", String(Date.now()));
        window.location.replace("/login");
        return;
      }
      onSaved(user?.name + ("role" in change ? " now has the " + change.role + " role."
        : change.status === "Blocked" ? " was blocked." : " was unblocked."));
      void cache.invalidateQueries({ queryKey: ["admin", "users"] });
      void cache.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
  });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const blocking = edit && "status" in edit && edit.status === "Blocked";
  const title = !edit ? "Account details" : "role" in edit ? "Change role?" : blocking ? "Block account?" : "Unblock account?";

  return (
    <dialog ref={dialog} className={cn(shell.modal, dialogPanel)} aria-labelledby="account-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) close(); }}>
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-soft text-accent sm:size-11"><AdminIcon name="shield" /></span>
            <h2 id="account-title" aria-live="polite" className="text-[1.3rem] font-[720] tracking-[-0.04em]">{title}</h2>
          </div>
          <button type="button" disabled={save.isPending} onClick={close} aria-label="Close account details" className={dialogCloseButton}><AdminIcon name="close" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7 sm:py-6">
          {query.isPending && <p role="status" className="py-10 text-center text-muted">Loading account…</p>}
          {query.isError && (
            <div role="alert" className={cn(alertBox, "flex flex-wrap items-center justify-between gap-3")}>
              <span>Couldn’t load this account.</span>
              <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
            </div>
          )}
          {user && (
            <div className="grid gap-5">
              {edit ? (
                <div className={cn(dialogSection, "grid gap-4 motion-safe:animate-enter")}>
                  <p className={infoBox}>
                    {"role" in edit ? `Change this account from ${user.role} to ${edit.role}?`
                      : blocking ? "This account will lose access until unblocked." : "This account will be able to sign in again."}
                    {" "}All existing sessions will end.
                    {self && " You will be signed out and lose Admin access."}
                    {"role" in edit && edit.role === "Admin" && " Admins can manage other accounts and moderate the marketplace."}
                  </p>
                  {save.isError && <p role="alert" className={alertBox}>{save.error instanceof ApiError && save.error.status < 500
                    ? save.error.message : "Unable to confirm the change. Reopen the account to check its current access."}</p>}
                  <div className={cn(dialogActions, "border-t border-line pt-4")}>
                    <button type="button" disabled={save.isPending} onClick={() => { setEdit(undefined); save.reset(); }} className={softButton}>Cancel</button>
                    <button type="button" disabled={save.isPending} className={blocking ? dangerButton : primaryButton}
                      onClick={() => save.mutate(edit)}>{save.isPending ? "Saving…" : "Confirm change"}</button>
                  </div>
                </div>
              ) : (
                <>
                  <section aria-labelledby="account-summary-heading" className={dialogSection}>
                    <SectionHeading id="account-summary-heading" icon="user" title="Account" />
                    <UserIdentity user={user} self={self} className="mt-4 rounded-xl border border-line bg-panel p-4" />
                    <dl className="mt-4 grid gap-x-5 gap-y-4 border-t border-line pt-4 sm:grid-cols-2">
                      <div className="min-w-0"><dt className={fieldLabel}>Role</dt><dd className={fieldValue}>{user.role}</dd></div>
                      <div className="min-w-0"><dt className={fieldLabel}>Status</dt><dd className={fieldValue}>{user.status}</dd></div>
                      <div className="min-w-0"><dt className={fieldLabel}>Registered</dt><dd className={fieldValue}>{joined(user.createdAt)}</dd></div>
                      <div className="min-w-0"><dt className={fieldLabel}>Email</dt><dd className={fieldValue}>{user.emailVerified ? "Verified" : "Unverified"}</dd></div>
                      {user.store && (
                        <div className="min-w-0 sm:col-span-2"><dt className={fieldLabel}>Store</dt><dd className={fieldValue}>{user.store.name}</dd></div>
                      )}
                    </dl>
                  </section>
                  <section aria-labelledby="account-access-heading" className={dialogSection}>
                    <SectionHeading id="account-access-heading" icon="shield" title="Access" />
                    <div className="mt-4">
                      <label htmlFor="account-role" className="block text-[0.82rem] font-[650]">Account role</label>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <select id="account-role" value={role ?? user.role} onChange={e => setRole(e.target.value as Role)}
                          className={cn(selectControl, selectStyles.select, selectIdle, "min-w-[9rem] flex-1")}>
                          {roles.map(option => (
                            <option key={option} value={option} disabled={option === "Seller" && !user.sellerEligible}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <button type="button" className={primaryButton} disabled={!role || role === user.role}
                          onClick={() => role && setEdit({ role })}>Change role</button>
                      </div>
                      {!user.sellerEligible && <p className="mt-2 text-[0.81rem] text-muted">Seller access requires an approved application and a store.</p>}
                    </div>
                    <button type="button" className={cn("mt-4 w-full", user.status === "Active" ? dangerButton : primaryButton)}
                      onClick={() => setEdit({ status: user.status === "Active" ? "Blocked" : "Active" })}>
                      {user.status === "Active" ? "Block account" : "Unblock account"}
                    </button>
                  </section>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
