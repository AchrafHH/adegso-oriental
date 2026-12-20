import { MapPinned, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useI18n } from "@/hooks/useI18n";

export function Advantages() {
  const { t } = useI18n();
  const advantages = [
    { icon: Truck, title: t("advDelivery"), text: t("advDeliveryText") },
    { icon: MessageCircle, title: t("advWhatsApp"), text: t("advWhatsAppText") },
    { icon: ShieldCheck, title: t("advCod"), text: t("advCodText") },
    { icon: MapPinned, title: t("advStore"), text: t("advStoreText") },
  ];

  return (
    <section className="bg-surface py-12">
      <Container>
        <SectionHeading eyebrow={t("whyUs")} title={t("advantages")} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {advantages.map((item, index) => (
            <Reveal key={item.title} delay={index * 80}>
              <article className="h-full rounded-xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <item.icon className="h-8 w-8 text-adegso" />
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
