import localFont from "next/font/local";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

// The site's typeface: one variable font file that holds every weight from 300 to 900.
// It has Latin letters, figures and the rupee sign; Hindi text falls back to the device's font.
const siteFont = localFont({
  src: "../public/bnbfont.woff2",
  weight: "300 900",
  style: "normal",
  display: "swap",
  variable: "--font-site",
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
  themeColor: "#0b3b33",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={siteFont.variable}>
      <body>{children}</body>
    </html>
  );
}
