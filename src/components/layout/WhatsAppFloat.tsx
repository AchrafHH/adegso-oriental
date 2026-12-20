import { MessageCircle } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { buildContactWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useDbStore } from "@/stores/dbStore";

export function WhatsAppFloat() {
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const { locale } = useI18n();

  return (
    <a
      href={getWhatsAppUrl(buildContactWhatsAppMessage(locale), phone)}
      target="_blank"
      rel="noreferrer"
      className="fixed end-4 bottom-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg"
      aria-label="WhatsApp"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
