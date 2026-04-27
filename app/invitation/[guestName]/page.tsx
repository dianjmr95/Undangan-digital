import type { Metadata } from "next";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { CalendarDays, Clock3, Heart, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CountdownTimer } from "@/components/invitation/countdown-timer";
import { MusicPlayer } from "@/components/invitation/music-player";
import { RSVPForm } from "@/components/invitation/rsvp-form";
import { WishesRealtime } from "@/components/invitation/wishes-realtime";
import { ShareInvitationButton } from "@/components/invitation/share-invitation-button";
import { DownloadInvitationButton } from "@/components/invitation/download-invitation-button";
import { GuestQRCode } from "@/components/invitation/guest-qr-code";
import { GiftCard } from "@/components/invitation/gift-card";
import { OpeningGate } from "@/components/invitation/opening-gate";
import { getInvitationData, getSettingValue } from "@/services/queries";
import { slugToDisplayName } from "@/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type Props = {
  params: Promise<{ guestName: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guestName } = await params;
  return {
    title: `Undangan untuk ${slugToDisplayName(guestName)}`,
    description: `Undangan pernikahan digital untuk ${slugToDisplayName(guestName)}.`,
  };
}

export default async function InvitationPage({ params }: Props) {
  const { guestName } = await params;
  const data = await getInvitationData(guestName);

  const bride = getSettingValue(data.settings, "couple_bride", "Anindya");
  const groom = getSettingValue(data.settings, "couple_groom", "Arya");
  const weddingDateSetting = getSettingValue(data.settings, "wedding_date", new Date().toISOString());
  const countdownTargetDate = data.events[0]?.event_date ?? weddingDateSetting;
  const tagline = getSettingValue(data.settings, "hero_tagline", "Dengan penuh sukacita kami mengundang Anda");
  const heroBadge = getSettingValue(data.settings, "hero_badge", "");
  const heroLabel = getSettingValue(data.settings, "hero_label", "The Wedding Of");
  const musicUrl = getSettingValue(data.settings, "music_url", "/music/wedding.mp3");
  const youtubeEmbedUrl = getSettingValue(data.settings, "youtube_embed_url", "");
  const hasHeroBadge = heroBadge.trim().length > 0;

  const guestLabel = data.guest?.name ?? slugToDisplayName(guestName);
  const invitationUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/invitation/${guestName}`;

  return (
    <OpeningGate guestName={guestLabel} bride={bride} groom={groom}>
      <main id="invitation-capture" className="pb-20">
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl border border-border/70 bg-card/80 p-2 shadow-lg backdrop-blur-md">
          <ThemeToggle />
          <MusicPlayer src={musicUrl} youtubeUrl={youtubeEmbedUrl || undefined} />
        </div>

        <section className="section reveal reveal-1 pt-8">
          <div className="hero-shell interactive-card p-6 text-center md:p-9">
            <div className="hero-content">
              {hasHeroBadge ? (
                <div className="flex justify-start">
                  <Badge className="palm-chip">{heroBadge}</Badge>
                </div>
              ) : null}

              <p className="mt-8 text-xs uppercase tracking-[0.34em] text-muted-foreground">{heroLabel}</p>
              <h1 className="heading-script mt-3 text-5xl text-primary sm:text-6xl lg:text-7xl">{groom} & {bride}</h1>
              <p className="mx-auto mt-4 max-w-xl text-balance text-muted-foreground">{tagline}</p>

              <div className="mt-8 rounded-2xl border border-border/70 bg-card/70 p-5 sm:p-6">
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Kepada Yth.</p>
                <p className="mt-2 text-2xl font-semibold sm:text-3xl">{guestLabel}</p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">Dengan hormat, kami mengundang Anda untuk hadir di hari bahagia kami.</p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <ShareInvitationButton url={invitationUrl} />
                  <DownloadInvitationButton targetId="invitation-capture" />
                </div>
              </div>

            </div>
          </div>
        </section>

        <section className="section reveal reveal-2">
          <Card className="glass interactive-card">
            <CardContent className="p-6 sm:p-8">
              <h2 className="heading-script section-title text-center text-3xl text-primary">Countdown Hari Bahagia</h2>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                {format(new Date(countdownTargetDate), "EEEE, dd MMMM yyyy", { locale: id })}
              </p>
              <div className="mt-6">
                <CountdownTimer targetDate={countdownTargetDate} />
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="section reveal reveal-3">
          <h2 className="heading-script section-title text-center text-4xl text-primary">Detail Acara</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {data.events.map((event) => (
              <Card key={event.id} className="glass interactive-card">
                <CardContent className="space-y-3 p-6 sm:p-7">
                  <Badge className="palm-chip">{event.event_type.toUpperCase()}</Badge>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="size-4" />{format(new Date(event.event_date), "EEEE, dd MMMM yyyy", { locale: id })}</p>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4" />{event.start_time ?? "-"} {event.end_time ? `- ${event.end_time}` : ""}</p>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{event.venue_name}</p>
                  <p className="text-sm text-muted-foreground">{event.venue_address}</p>
                  {event.map_embed_url ? (
                    <iframe
                      title={`Peta ${event.title}`}
                      src={event.map_embed_url}
                      loading="lazy"
                      className="h-56 w-full rounded-xl border border-border"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="section reveal reveal-4">
          <h2 className="heading-script section-title text-center text-4xl text-primary">Love Story</h2>
          <div className="mt-8 space-y-4">
            {data.stories.map((item) => (
              <div key={item.id} className="glass interactive-card flex items-start gap-4 rounded-2xl p-5 sm:p-6">
                <div className="mt-1"><Heart className="size-5 text-primary" /></div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{format(new Date(item.story_date), "dd MMM yyyy", { locale: id })}</p>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section reveal reveal-5">
          <h2 className="heading-script section-title text-center text-4xl text-primary">Gallery Prewedding</h2>
          <div className="invitation-grid mt-8">
            {data.gallery.map((item) => (
              <div key={item.id} className="group interactive-card overflow-hidden rounded-2xl border border-border bg-card">
                <div className="relative aspect-[4/5] w-full bg-muted/30">
                  <img
                    src={item.image_url}
                    alt="Gallery"
                    className="absolute inset-0 h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section reveal reveal-6">
          <h2 className="heading-script section-title text-center text-4xl text-primary">RSVP Konfirmasi</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-muted-foreground">
            Kehadiran Anda merupakan kebahagiaan bagi kami. Silakan isi form berikut untuk konfirmasi.
          </p>
          <div className="mx-auto mt-8 max-w-2xl">
            <RSVPForm guestSlug={guestName} />
          </div>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            Total konfirmasi hadir: <span className="font-semibold text-primary">{data.rsvpSummary.hadir}</span> | Tidak hadir: <span className="font-semibold text-primary">{data.rsvpSummary.tidak_hadir}</span>
          </div>
        </section>

        <section className="section reveal reveal-6">
          <h2 className="heading-script section-title text-center text-4xl text-primary">Wedding Wishes</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-muted-foreground">
            Kirimkan doa dan ucapan terbaik Anda untuk kedua mempelai.
          </p>
          <div className="mt-8">
            <WishesRealtime initialData={data.wishes} guestSlug={guestName} />
          </div>
        </section>

        <section className="section reveal reveal-7">
          <h2 className="heading-script section-title text-center text-4xl text-primary">Amplop Digital</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {data.gifts.map((gift) => (
              <GiftCard
                key={gift.id}
                bankName={gift.bank_name}
                accountName={gift.account_name}
                accountNumber={gift.account_number}
                qrisImageUrl={gift.qris_image_url}
              />
            ))}
          </div>
        </section>

        <section className="section reveal reveal-7 pt-0">
          <div className="glass interactive-card flex flex-col items-center justify-between gap-5 rounded-2xl p-6 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-sm text-muted-foreground">Guest QR Check-in</p>
              <p className="font-semibold">Scan saat tiba di venue</p>
            </div>
            <GuestQRCode value={`${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/api/checkin/${data.guest?.id ?? ""}`} />
            <Badge className="palm-chip">Valid for one-time check-in</Badge>
          </div>
        </section>
      </main>
    </OpeningGate>
  );
}
