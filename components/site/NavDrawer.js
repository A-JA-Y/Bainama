"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, BriefcaseBusiness, Building2, ChevronRight, CirclePlus, Factory, HandCoins, House, Info, LandPlot, LayoutGrid, Mail, Map, MapPin, Menu, Phone, ShieldCheck, Warehouse, X } from "lucide-react";

const ICONS = {
  Projects: Building2,
  Homes: House,
  "All listings": LayoutGrid,
  Commercial: BriefcaseBusiness,
  Industrial: Factory,
  Warehouse,
  Preleased: HandCoins,
  Plots: LandPlot,
  Areas: MapPin,
  Guides: BookOpen,
  "Map view": Map,
};

/**
 * The menu button and the drawer it opens, used at every screen width.
 *
 * The drawer is always in the page, hidden and inert while closed, so every
 * link in it is in the HTML that search engines read.
 */
export default function NavDrawer({ nav, phone }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const panel = useRef(null);
  const closeButton = useRef(null);

  // The page behind stays still while the menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Escape closes the menu; Tab stays inside it.
  useEffect(() => {
    if (!open) return undefined;
    closeButton.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const stops = [...panel.current.querySelectorAll("a[href], button, summary")].filter((element) => element.getClientRects().length);
      if (!stops.length) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <>
      <button type="button" className="icon-btn" ref={toggle} aria-expanded={open} aria-controls="site-drawer" aria-label="Open menu" onClick={() => setOpen(true)}>
        <Menu size={22} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <div className={`drawer${open ? " is-open" : ""}`} inert={!open}>
        <div className="drawer__overlay" onClick={close} />
        <div id="site-drawer" className="drawer__panel" ref={panel} role="dialog" aria-modal="true" aria-label="Menu">
          <div className="drawer__head">
            <span>Menu</span>
            <button type="button" className="drawer__close" ref={closeButton} aria-label="Close menu" onClick={close}>
              <X size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <nav
            className="drawer__body"
            aria-label="Main"
            onClick={(event) => {
              if (event.target.closest("a")) setOpen(false);
            }}
          >
            <Link href="/list-your-property" className="drawer__row drawer__row--accent">
              <CirclePlus size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>List your property</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            {nav.map((item) => {
              const Icon = ICONS[item.label] || Building2;
              return item.href ? (
                <Link key={item.label} href={item.href} className="drawer__row">
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              ) : (
                <details key={item.label} className="drawer__group">
                  <summary className="drawer__row">
                    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                    <span>{item.label}</span>
                    <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
                  </summary>
                  <div className="drawer__sub">
                    {item.groups.map((group) => (
                      <Fragment key={group.title || item.label}>
                        {group.title && item.groups.length > 1 ? <p className="drawer__sub-title">{group.title}</p> : null}
                        {group.links.map((link) => (
                          <Link key={`${group.title || item.label}-${link.href}`} href={link.href}>
                            {link.label}
                            {link.note ? <small>{link.note}</small> : null}
                          </Link>
                        ))}
                      </Fragment>
                    ))}
                  </div>
                </details>
              );
            })}
            <p className="drawer__title">Bainama</p>
            <Link href="/about" className="drawer__row">
              <Info size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>About Bainama</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link href="/how-we-verify" className="drawer__row">
              <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>How we verify</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link href="/contact" className="drawer__row">
              <Mail size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>Contact</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <div className="drawer__actions">
              {phone ? (
                <a className="btn btn--block" href={`tel:${phone}`}>
                  <Phone size={18} aria-hidden="true" /> Call {phone}
                </a>
              ) : null}
              <Link className="btn btn--gold btn--block" href="/contact">
                Talk to an advisor
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </>
  );
}
