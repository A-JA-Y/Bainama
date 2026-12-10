"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";

export default function MobileNav({ nav, phone }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="icon-btn menu-toggle"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
      {open ? (
        <nav
          id="mobile-nav"
          className="mobile-nav"
          aria-label="Main"
          onClick={(event) => {
            if (event.target.closest("a")) setOpen(false);
          }}
        >
          {nav.map((item) =>
            item.href ? (
              <Link key={item.label} href={item.href}>
                {item.label}
              </Link>
            ) : (
              <details key={item.label}>
                <summary>{item.label}</summary>
                <div>
                  {item.groups.flatMap((group) => group.links).map((link) => (
                    <Link key={`${item.label}-${link.href}`} href={link.href}>
                      {link.label}
                    </Link>
                  ))}
                </div>
              </details>
            ),
          )}
          <Link href="/about">About Bainama</Link>
          <Link href="/contact">Contact</Link>
          <div className="mobile-nav__actions">
            {phone ? (
              <a className="btn btn--block" href={`tel:${phone}`}>
                <Phone size={18} aria-hidden="true" /> Call {phone}
              </a>
            ) : null}
            <Link className="btn btn--gold btn--block" href="/contact">
              Talk to an advisor
            </Link>
            <Link className="btn btn--outline btn--block" href="/list-your-property">
              List your property
            </Link>
          </div>
        </nav>
      ) : null}
    </>
  );
}
