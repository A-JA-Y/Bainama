import Link from "next/link";

/** The Bainama mark: navy with an orange corner. `light` draws it in white, for the navy bar. */
export function LogoMark({ className = "logo__mark", light = false }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path fill={light ? "#fff" : "#1E2144"} fillRule="evenodd" d="M8 4h8v12h14l10 10v18H8V4zm8 21v11h14V25H16z" />
      <path fill="#F36F21" d="M30 16v10h10z" />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <Link href="/" className={`logo${light ? " logo--light" : ""}`} aria-label="Bainama home">
      <LogoMark light={light} />
      <span className="logo__text">
        <span className="logo__name">Bainama</span>
        <span className="logo__tag">Verified property</span>
      </span>
    </Link>
  );
}
