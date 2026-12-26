"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { markEnquired } from "@/lib/enquired";

export const COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+971", label: "AE +971" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+65", label: "SG +65" },
  { code: "+61", label: "AU +61" },
];

async function sendToSite(lead) {
  const response = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
  });
  const result = await response.json().catch(() => ({}));
  return response.ok ? {} : { error: result.error || "Something went wrong. Please try again.", errors: result.errors };
}

/**
 * Posts an enquiry to /api/leads. Used on project pages, hubs, listings and the contact page.
 * `send` posts it somewhere else instead; it resolves to {} or { error, errors }.
 */
export default function LeadForm({
  source = "contact",
  projectSlug = "",
  projectName = "",
  listingId = "",
  submitLabel = "Submit",
  showMessage = true,
  messageLabel = "Message (optional)",
  messagePlaceholder = "",
  successText,
  children,
  detailFields = [],
  send = sendToSite,
}) {
  const id = useId();
  const pathname = usePathname();
  const [state, setState] = useState({ status: "idle", error: "", errors: {} });

  async function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    // Extra fields (e.g. on "List your property") travel together as `details`.
    const details = {};
    for (const key of detailFields) {
      if (data[key]) details[key] = data[key];
      delete data[key];
    }
    setState({ status: "sending", error: "", errors: {} });
    try {
      const { error, errors } = await send({
        ...data,
        details: detailFields.length ? details : undefined,
        consent: data.consent === "on",
        source,
        projectSlug,
        projectName,
        listingId,
        page: pathname,
      });
      if (error) {
        setState({ status: "error", error, errors: errors || {} });
        return;
      }
      form.reset();
      markEnquired();
      setState({ status: "sent", error: "", errors: {} });
    } catch {
      setState({ status: "error", error: "We could not send your request. Check your connection and try again.", errors: {} });
    }
  }

  if (state.status === "sent") {
    return (
      <div className="form-alert form-alert--success" role="status">
        {successText || `Thank you. Our team will contact you soon${projectName ? ` about ${projectName}` : ""}.`}
      </div>
    );
  }

  const errors = state.errors;
  return (
    <form className="lead-form" onSubmit={onSubmit} noValidate>
      {state.error ? (
        <div className="form-alert form-alert--error" role="alert">
          {state.error}
        </div>
      ) : null}
      <div className="field">
        <label htmlFor={`${id}-name`}>Name</label>
        <input id={`${id}-name`} name="name" autoComplete="name" required maxLength={80} aria-invalid={Boolean(errors.name)} />
        {errors.name ? <span className="field__error">{errors.name}</span> : null}
      </div>
      <div className="field">
        <label htmlFor={`${id}-phone`}>Phone number</label>
        <div className="phone-field">
          <select name="countryCode" aria-label="Country code" defaultValue="+91">
            {COUNTRY_CODES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            maxLength={20}
            aria-invalid={Boolean(errors.phone)}
          />
        </div>
        {errors.phone ? <span className="field__error">{errors.phone}</span> : null}
      </div>
      <div className="field">
        <label htmlFor={`${id}-email`}>Email (optional)</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" maxLength={160} aria-invalid={Boolean(errors.email)} />
        {errors.email ? <span className="field__error">{errors.email}</span> : null}
      </div>
      {children}
      {showMessage ? (
        <div className="field">
          <label htmlFor={`${id}-message`}>{messageLabel}</label>
          <textarea id={`${id}-message`} name="message" rows={3} maxLength={1500} placeholder={messagePlaceholder} />
        </div>
      ) : null}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="check">
        <input type="checkbox" name="consent" required aria-invalid={Boolean(errors.consent)} />
        <span>
          I agree to be contacted by Bainama by call, SMS, WhatsApp or email about this enquiry, and I accept the{" "}
          <Link href="/privacy">privacy policy</Link>.
        </span>
      </label>
      {errors.consent ? <span className="field__error">{errors.consent}</span> : null}
      <button type="submit" className="btn btn--gradient btn--block btn--lg" disabled={state.status === "sending"}>
        {state.status === "sending" ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
