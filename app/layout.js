import localFont from "next/font/local";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

// The site's typeface is Plus Jakarta Sans, the first choice in the brand kit: a variable
// font that holds every weight from 200 to 800 (SIL Open Font License, files as published
// by Google Fonts). The files sit in app/fonts, so building the site needs no font service.
const siteFont = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  variable: "--font-site",
});

// Accented letters and the rupee sign are in a second file. The browser fetches it only
// on pages that show one of those characters. Hindi text falls back to the device's font.
const siteFontExt = localFont({
  src: "./fonts/plus-jakarta-sans-latin-ext.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-site-ext",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bainama: new projects and property in Noida & Greater Noida",
    template: "%s | Bainama",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, locale: "en_IN", type: "website" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport = {
  themeColor: "#1e2144",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${siteFont.variable} ${siteFontExt.variable}`}>
      <body>{children}</body>
    </html>
  );
}
