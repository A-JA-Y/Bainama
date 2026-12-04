import { MessageCircle } from "lucide-react";

export default function WhatsAppButton({ number }) {
  const digits = String(number || "").replace(/\D/g, "");
  if (!digits) return null;
  const text = encodeURIComponent("Hello Bainama, I would like to know more about a property.");
  return (
    <a className="whatsapp-fab" href={`https://wa.me/${digits}?text=${text}`} target="_blank" rel="noopener noreferrer">
      <MessageCircle size={22} aria-hidden="true" />
      <span>Chat on WhatsApp</span>
    </a>
  );
}
