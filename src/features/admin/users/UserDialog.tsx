import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { AdminIcon } from "../AdminIcon";
import { UserIdentity, joined } from "./UserIdentity";
import { editAccess, getUser, roles, type AccessEdit, type Role } from "./usersApi";
import styles from "./users.module.css";

type Props = {
  memberId: string;
  userId: string;
  close: () => void;
  onSaved: (message: string) => void;
};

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
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="account-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) close(); }}>
      <div className={styles.heading}>
        <h2 id="account-title" aria-live="polite">{title}</h2>
        <button disabled={save.isPending} onClick={close} aria-label="Close account details"><AdminIcon name="close" /></button>
      </div>
      {query.isPending && <p role="status">Loading account…</p>}
      {query.isError && <p role="alert">Couldn’t load this account. <button onClick={() => query.refetch()}>Try again</button></p>}
      {user && (
        <>
          <UserIdentity user={user} self={self} />
          {edit ? (
            <>
              <p className={styles.warning}>
                {"role" in edit ? `Change this account from ${user.role} to ${edit.role}?`
                  : blocking ? "This account will lose access until unblocked." : "This account will be able to sign in again."}
                {" "}All existing sessions will end.
                {self && " You will be signed out and lose Admin access."}
                {"role" in edit && edit.role === "Admin" && " Admins can manage other accounts and moderate the marketplace."}
              </p>
              {save.isError && <p role="alert">{save.error instanceof ApiError && save.error.status < 500
                ? save.error.message : "Unable to confirm the change. Reopen the account to check its current access."}</p>}
              <div className={styles.actions}>
                <button disabled={save.isPending} onClick={() => { setEdit(undefined); save.reset(); }}>Cancel</button>
                <button disabled={save.isPending} className={blocking ? styles.danger : styles.primary}
                  onClick={() => save.mutate(edit)}>{save.isPending ? "Saving…" : "Confirm change"}</button>
              </div>
            </>
          ) : (
            <>
              <dl className={styles.facts}>
                <div><dt>Role</dt><dd>{user.role}</dd></div>
                <div><dt>Status</dt><dd>{user.status}</dd></div>
                <div><dt>Registered</dt><dd>{joined(user.createdAt)}</dd></div>
                <div><dt>Email</dt><dd>{user.emailVerified ? "Verified" : "Unverified"}</dd></div>
                {user.store && <div><dt>Store</dt><dd>{user.store.name}</dd></div>}
              </dl>
              <label htmlFor="account-role">Account role</label>
              <div className={styles.actions}>
                <select id="account-role" value={role ?? user.role} onChange={e => setRole(e.target.value as Role)}>
                  {roles.map(option => (
                    <option key={option} value={option} disabled={option === "Seller" && !user.sellerEligible}>
                      {option}
                    </option>
                  ))}
                </select>
                <button className={styles.primary} disabled={!role || role === user.role}
                  onClick={() => role && setEdit({ role })}>Change role</button>
              </div>
              {!user.sellerEligible && <p className={styles.hint}>Seller access requires an approved application and a store.</p>}
              <button className={user.status === "Active" ? styles.danger : styles.primary}
                onClick={() => setEdit({ status: user.status === "Active" ? "Blocked" : "Active" })}>
                {user.status === "Active" ? "Block account" : "Unblock account"}
              </button>
            </>
          )}
        </>
      )}
    </dialog>
  );
}
