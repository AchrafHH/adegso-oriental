import { Outlet } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { useI18n } from "@/hooks/useI18n";

export function PublicLayout() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-svh flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:bg-white focus:px-3 focus:py-2">
        {t("skip")}
      </a>
      <Header />
      <main id="contenu" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
