"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CloseIcon } from "@/components/icons";
import {
  armCorporatePopup, bindCorporateDismissals, excludesCorporatePopup, isXmasCorporateActive,
  onXmasCorporateEnd, recordCorporateVisit, shouldShowCorporatePopup,
  XMAS_CORPORATE_SHOP, XMAS_CORPORATE_TITLE, XMAS_CORPORATE_WHATSAPP,
} from "@/lib/promos/xmasCorporate";
import styles from "./XmasCorporatePopup.module.css";

const storage = () => window.localStorage;

export default function XmasCorporatePopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const shownThisPage = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dismiss = useCallback(() => {
    recordCorporateVisit(storage);
    setOpen(false);
  }, []);

  useEffect(() => {
    if (shownThisPage.current || excludesCorporatePopup(pathname) || !shouldShowCorporatePopup(storage)) return;
    return armCorporatePopup(window, () => !shownThisPage.current && shouldShowCorporatePopup(storage), () => {
      shownThisPage.current = true;
      recordCorporateVisit(storage);
      setOpen(true);
    });
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => onXmasCorporateEnd(() => setOpen(false)), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    const closeButton = closeRef.current;
    if (!open || !dialog || !closeButton || !isXmasCorporateActive() || excludesCorporatePopup(pathname)) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Native modal dialogs make the rest of the page inert and keep Tab focus inside.
    dialog.showModal();
    dialog.focus();
    const unbind = bindCorporateDismissals(dialog, closeButton, dismiss);
    return () => {
      unbind();
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open, pathname, dismiss]);

  return (
    <dialog ref={dialogRef} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="xmas-corporate-heading" tabIndex={-1} onKeyDown={(event) => event.stopPropagation()}>
      <div className={styles.card}>
        <button ref={closeRef} type="button" aria-label="Close Christmas promotion" className={styles.close}>
          <CloseIcon className="h-5 w-5" />
        </button>
        <Image src="/images/christmas/popup.webp" alt="" width={840} height={560} sizes="(max-width: 466px) 90vw, 420px" className={styles.image} />
        <div className={styles.body}>
          <h2 id="xmas-corporate-heading" className="font-display text-[28px] font-bold leading-tight">{XMAS_CORPORATE_TITLE}</h2>
          <p>Dear Valued Clients,</p>
          <p><em className="font-semibold">Did you know</em> that you can request an official invoice and an eTIMS-compliant receipt for your corporate and bulk orders?</p>
          <p>We look forward to serving you this festive season.</p>
          <p><em>Thank you for always choosing us.</em><br /><span className="font-semibold">Watch Fusion Ke</span></p>
          <a href={XMAS_CORPORATE_WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={dismiss} className="block rounded-lg bg-brand-gold px-5 py-3 text-center text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            Order on WhatsApp
          </a>
          <Link href={XMAS_CORPORATE_SHOP} onClick={dismiss} className="self-center text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Shop Christmas gifts</Link>
        </div>
      </div>
    </dialog>
  );
}
