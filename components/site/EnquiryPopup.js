"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import LeadForm from "@/components/site/LeadForm";
import { useEnquired } from "@/lib/enquired";
import submitForm from "@/lib/submit-form";
import { checkContact, text } from "@/lib/validation";

const EVERY_MS = 5000;

/** True while the popup would interrupt typing, or cover the menu or the photo viewer. */
function isBusy() {
  return Boolean(document.activeElement?.closest("form, input, textarea, select") || document.querySelector(".drawer.is-open, .lightbox"));
}

/** Checks the form, then sends it to the leads API instead of this site's own /api/leads. */
async function sendToLeadsApi(data) {
  // Honeypot: real visitors never see the "website" field. Pretend success to bots.
  if (data.website) return {};
  const { contact, error, errors } = checkContact(data);
  if (error) return { error, errors };
  try {
    await submitForm({ data: { ...contact, message: text(data.message, 1500) } });
    return {};
  } catch {
    return { error: "We could not send your request. Please try again." };
  }
}

/** Enquiry form that opens every 5 seconds, counted from when it was last closed, until the visitor sends an enquiry. */
export default function EnquiryPopup() {
  const enquired = useEnquired();
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);

  useEffect(() => {
    if (enquired || open) return undefined;
    const timer = setInterval(() => {
      if (!isBusy()) setOpen(true);
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [enquired, open]);

  // showModal() keeps the keyboard inside the popup and closes it on Escape.
  useEffect(() => {
    if (!open) return undefined;
    dialog.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;
  const close = () => dialog.current?.close();
  return (
    <dialog
      className="enquiry-popup"
      ref={dialog}
      aria-labelledby="enquiry-popup-title"
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target.closest("a")) close();
      }}
    >
      <div className="enquiry-popup__head">
        <h2 id="enquiry-popup-title">Looking for a property?</h2>
        <button type="button" className="drawer__close" onClick={close} aria-label="Close enquiry form">
          <X size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      <p>Tell us what you need and our team will call you back.</p>
      <LeadForm send={sendToLeadsApi} submitLabel="Request a call back" messageLabel="What do you need? (optional)" />
    </dialog>
  );
}
