import Link from "next/link";

export function LogoMark({ className = "logo__mark" }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#0b3b33" />
      <path d="M10 22 24 11l14 11" fill="none" stroke="#cdb07a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M17 37V21.5h8.2c3.6 0 5.8 1.9 5.8 4.6 0 1.8-1 3.1-2.6 3.7 2 .5 3.3 2 3.3 4 0 3-2.4 5.2-6.3 5.2H17Z"
        fill="#fff"
        transform="translate(0 -2)"
      />
      <path d="M21.5 25.5v3.4h3.4c1.2 0 1.9-.6 1.9-1.7s-.7-1.7-1.9-1.7h-3.4Zm0 6.8v3.6h3.8c1.3 0 2.1-.7 2.1-1.8s-.8-1.8-2.1-1.8h-3.8Z" fill="#0b3b33" transform="translate(0 -2)" />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <Link href="/" className={`logo${light ? " logo--light" : ""}`} aria-label="Bainama home">
      <LogoMark />
      <span className="logo__text">
        <span className="logo__name">Bainama</span>
        <span className="logo__tag">Verified property</span>
      </span>
    </Link>
  );
}
