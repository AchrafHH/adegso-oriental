import { useEffect, useRef, useState } from "react";
import { MessageCircle, Pause, Play } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { storeConfig } from "@/config/store";
import { useI18n } from "@/hooks/useI18n";
import { buildContactWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useDbStore } from "@/stores/dbStore";

export function Hero() {
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const { t, locale } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [motionOk, setMotionOk] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMotionOk(!reduced);
    setPlaying(!reduced);
  }, []);

  function toggleVideo() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  return (
    <section className="relative isolate min-h-[92svh] overflow-hidden bg-ink text-white">
      {motionOk ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          poster={storeConfig.assets.poster}
        >
          <source src={storeConfig.assets.heroVideo} type="video/mp4" />
        </video>
      ) : (
        <img src={storeConfig.assets.storeImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,14,26,0.88)_0%,rgba(8,14,26,0.55)_52%,rgba(8,14,26,0.28)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />

      <Container className="relative grid min-h-[92svh] items-end gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-16">
        <div className="hero-copy">
          <BrandLogo imgClassName="h-20 sm:h-24" />
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.28em] text-white/75">{t("heroKicker")}</p>
          <h1 className="mt-3 max-w-xl font-display text-6xl font-bold uppercase leading-none sm:text-7xl">
            {storeConfig.name}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">{t("tagline")}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button to="/catalogue" variant="light">
              {t("seeCatalog")}
            </Button>
            <Button
              href={getWhatsAppUrl(buildContactWhatsAppMessage(locale), phone)}
              target="_blank"
              rel="noreferrer"
              variant="whatsapp"
            >
              <MessageCircle className="h-4 w-4" />
              {t("orderWhatsApp")}
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <article className="universe-card bg-adegso/90 backdrop-blur">
            <p className="text-sm uppercase tracking-[0.18em] text-white/75">{t("universe")}</p>
            <p className="mt-2 font-display text-5xl font-bold">ADEGSO</p>
            <p className="mt-2 text-sm text-white/90">{t("adegsoLead")}</p>
          </article>
          <article className="universe-card bg-qawi/90 backdrop-blur">
            <p className="text-sm uppercase tracking-[0.18em] text-white/80">{t("universe")}</p>
            <p className="mt-2 font-display text-5xl font-bold">QAWI</p>
            <p className="mt-2 text-sm text-white/95">{t("qawiLead")}</p>
          </article>
        </div>
      </Container>

      {motionOk ? (
        <button
          type="button"
          onClick={toggleVideo}
          className="absolute end-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? t("pauseVideo") : t("playVideo")}
        </button>
      ) : null}
    </section>
  );
}
