import type {
  EventInfo,
  Gallery,
  GiftAccount,
  Guest,
  LoveStory,
  RSVP,
  Setting,
  Wish,
} from "@/types/database";
import { createClient as createServerClient } from "@/lib/supabase/server";

export type InvitationData = {
  guest: Guest | null;
  settings: Setting[];
  events: EventInfo[];
  gallery: Gallery[];
  gifts: GiftAccount[];
  stories: LoveStory[];
  wishes: Wish[];
  rsvpSummary: {
    hadir: number;
    tidak_hadir: number;
  };
};

export async function getInvitationData(guestSlug?: string): Promise<InvitationData> {
  const supabase = await createServerClient();

  const [guestRes, settingsRes, eventsRes, galleryRes, giftsRes, storiesRes, wishesRes, rsvpRes] = await Promise.all([
    guestSlug ? supabase.from("guests").select("*").eq("slug", guestSlug).maybeSingle() : Promise.resolve({ data: null } as { data: Guest | null }),
    supabase.from("settings").select("*").eq("is_public", true).order("key", { ascending: true }),
    supabase.from("events").select("*").order("event_date", { ascending: true }),
    supabase.from("gallery").select("*").order("sort_order", { ascending: true }),
    supabase.from("gift_accounts").select("*").order("created_at", { ascending: true }),
    supabase.from("love_story").select("*").order("sort_order", { ascending: true }),
    supabase.from("wishes").select("*").order("created_at", { ascending: false }).limit(30),
    supabase.from("rsvp").select("attendance_status"),
  ]);

  const rsvpSummary = {
    hadir: rsvpRes.data?.filter((x) => x.attendance_status === "hadir").length ?? 0,
    tidak_hadir: rsvpRes.data?.filter((x) => x.attendance_status === "tidak_hadir").length ?? 0,
  };

  return {
    guest: guestRes.data ?? null,
    settings: settingsRes.data ?? [],
    events: eventsRes.data ?? [],
    gallery: galleryRes.data ?? [],
    gifts: giftsRes.data ?? [],
    stories: storiesRes.data ?? [],
    wishes: wishesRes.data ?? [],
    rsvpSummary,
  };
}

export type AdminData = {
  stats: {
    total_guests: number;
    total_rsvp: number;
    total_hadir: number;
    total_tidak_hadir: number;
  };
  guests: Guest[];
  rsvp: RSVP[];
  wishes: Wish[];
  gallery: Gallery[];
  events: EventInfo[];
  gifts: GiftAccount[];
  stories: LoveStory[];
  settings: Setting[];
};

export async function getAdminData(): Promise<AdminData> {
  const supabase = await createServerClient();

  const [statsRes, guestsRes, rsvpRes, wishesRes, galleryRes, eventsRes, giftsRes, storiesRes, settingsRes] = await Promise.all([
    supabase.from("admin_stats").select("*").maybeSingle(),
    supabase.from("guests").select("*").order("created_at", { ascending: false }),
    supabase.from("rsvp").select("*").order("created_at", { ascending: false }),
    supabase.from("wishes").select("*").order("created_at", { ascending: false }),
    supabase.from("gallery").select("*").order("sort_order", { ascending: true }),
    supabase.from("events").select("*").order("event_date", { ascending: true }),
    supabase.from("gift_accounts").select("*").order("created_at", { ascending: true }),
    supabase.from("love_story").select("*").order("sort_order", { ascending: true }),
    supabase.from("settings").select("*").order("key", { ascending: true }),
  ]);

  return {
    stats:
      statsRes.data ?? {
        total_guests: 0,
        total_rsvp: 0,
        total_hadir: 0,
        total_tidak_hadir: 0,
      },
    guests: guestsRes.data ?? [],
    rsvp: rsvpRes.data ?? [],
    wishes: wishesRes.data ?? [],
    gallery: galleryRes.data ?? [],
    events: eventsRes.data ?? [],
    gifts: giftsRes.data ?? [],
    stories: storiesRes.data ?? [],
    settings: settingsRes.data ?? [],
  };
}

export function getSettingValue(settings: Setting[], key: string, fallback = "") {
  const setting = settings.find((item) => item.key === key);
  if (!setting) return fallback;
  if (typeof setting.value === "string") return setting.value;
  return JSON.stringify(setting.value);
}
