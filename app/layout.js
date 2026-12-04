import "./globals.css";

export const metadata = {
  title: "Bainama — Find a place to call yours",
  description:
    "Discover handpicked homes and new launches from trusted real estate developers across India.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
