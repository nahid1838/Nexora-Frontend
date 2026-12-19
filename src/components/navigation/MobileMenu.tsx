import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./navbar.module.css";

export function MobileMenu({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    function closeOnDesktop() {
      if (desktop.matches) dialog.current?.close();
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className={styles.mobile}>
      <button
        className={styles.iconButton}
        aria-label="Open navigation"
        aria-controls="navigation-drawer"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        id="navigation-drawer"
        aria-labelledby="drawer-title"
        className={styles.drawer}
        onClose={() => setOpen(false)}
        onClick={event => {
          const target = event.target;
          if (target === event.currentTarget || (target instanceof Element && target.closest("a"))) {
            event.currentTarget.close();
          }
        }}
      >
        <div className={styles.drawerContent}>
          <div className={styles.drawerTop}>
            <strong id="drawer-title">Menu</strong>
            <button className={styles.iconButton} aria-label="Close navigation" onClick={() => dialog.current?.close()}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 5l14 14M5 19 19 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  );
}
