import QRCode from "qrcode";

/** Server-rendered QR code (SVG) pointing at the state RERA portal. */
export default async function ReraQr({ url, label }) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#0b3b33", light: "#ffffff" },
  });
  return (
    <a className="rera-qr" href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <span className="rera-qr__code" dangerouslySetInnerHTML={{ __html: svg }} />
    </a>
  );
}
