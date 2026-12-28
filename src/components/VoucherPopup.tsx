"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { CloseIcon } from "@/components/icons";
import {
  excludesVoucherPopup, recordVoucherPopup, shouldShowVoucherPopup, VOUCHER_PAGE, VOUCHER_POPUP_DELAY,
} from "@/lib/promos/voucherPopup";

const storage = () => window.localStorage;

// Reminds shoppers that a gift voucher can be bought and redeemed at the shop. A native dialog: Escape, the close button and a press
// outside all close it. Text only, so it downloads no picture.
export default function VoucherPopup() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = useRef(false);
  const close = () => dialog.current?.close();

  useEffect(() => {
    if (excludesVoucherPopup(pathname)) return;
    const timer = setTimeout(() => {
      const box = dialog.current;
      // Not on top of another open box, such as the menu or the cart, and never while the shopper is typing: it would take the keyboard away.
      if (!box || shown.current || !shouldShowVoucherPopup(storage) || document.querySelector("dialog[open], [data-overlay-open], input:focus, textarea:focus, select:focus")) return;
      shown.current = true;
      recordVoucherPopup(storage);
      box.showModal();
      // Focus the box itself, so no button opens with a ring around it; Tab still moves to the controls.
      box.focus();
    }, VOUCHER_POPUP_DELAY);
    return () => {
      clearTimeout(timer);
      close();
    };
  }, [pathname]);

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="voucher-popup-title"
      onClick={(event) => event.target === dialog.current && close()}
      onKeyDown={(event) => event.stopPropagation()}
      className="w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-3xl border-0 p-0 shadow-2xl outline-none backdrop:bg-black/65"
    >
      <div className="relative bg-[#1E2235] px-6 pb-6 pt-6 text-left text-white">
        <button type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-gold">
          <CloseIcon className="h-5 w-5" />
        </button>
        <h2 id="voucher-popup-title" className="pr-10 font-display text-3xl font-bold leading-tight text-brand-gold">Give a gift voucher</h2>
        <p className="mt-3 text-sm leading-relaxed text-white">You can always buy a gift voucher, and your loved one can redeem it in store.</p>
        <Link href={VOUCHER_PAGE} onClick={close} className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-brand-gold px-5 text-sm font-bold text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          How to buy a voucher
        </Link>
      </div>
    </dialog>
  );
}
