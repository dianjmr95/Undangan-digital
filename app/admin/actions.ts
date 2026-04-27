"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function revalidatePublicInvitation() {
  revalidatePath("/", "layout");
  revalidatePath("/invitation/[guestName]", "page");
}

function assertNoError(error: { message: string } | null) {
  if (error) {
    throw new Error(error.message);
  }
}

const ALLOWED_GIFT_PROVIDERS = [
  "BCA",
  "BRI",
  "BNI",
  "MANDIRI",
  "BSI",
  "SHOPEEPAY",
  "DANA",
  "GOPAY",
] as const;

function normalizeGiftProvider(value: string) {
  const normalized = value.trim().toUpperCase().replace(/\s+/g, "");
  if (ALLOWED_GIFT_PROVIDERS.includes(normalized as (typeof ALLOWED_GIFT_PROVIDERS)[number])) {
    return normalized;
  }
  throw new Error("Nama bank/e-wallet harus salah satu dari: BCA, BRI, BNI, MANDIRI, BSI, SHOPEEPAY, DANA, GOPAY.");
}

function ensureValidUrl(value: string, fieldName: string) {
  try {
    const parsed = new URL(value);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error();
    }
  } catch {
    throw new Error(`${fieldName} harus berupa URL valid (http/https).`);
  }
}

function looksLikeCoordinates(value: string) {
  return /^\s*-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*$/.test(value);
}

function extractCoordinates(input: string) {
  const rawCoordMatch = input.match(/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/);
  if (rawCoordMatch) {
    return `${rawCoordMatch[1]},${rawCoordMatch[2]}`;
  }

  const atMatch = input.match(/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/);
  if (atMatch) {
    return `${atMatch[1]},${atMatch[2]}`;
  }

  const pbMatch = input.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/);
  if (pbMatch) {
    return `${pbMatch[1]},${pbMatch[2]}`;
  }

  return null;
}

function toGoogleEmbedQuery(query: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=17&output=embed`;
}

function normalizeMapUrl(value: string, venueAddress?: string) {
  const raw = value.trim();
  if (!raw) {
    const fallbackAddress = venueAddress?.trim();
    return fallbackAddress ? toGoogleEmbedQuery(fallbackAddress) : null;
  }

  const coordinates = extractCoordinates(raw);
  if (coordinates) {
    return toGoogleEmbedQuery(coordinates);
  }

  const iframeMatch = raw.match(/src=["']([^"']+)["']/i);
  const src = iframeMatch?.[1] ?? raw;

  let parsed: URL;
  try {
    parsed = new URL(src);
  } catch {
    throw new Error("URL maps tidak valid.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("URL maps harus menggunakan http/https.");
  }

  const host = parsed.hostname.replace(/^www\./, "");
  const isGoogleMaps = host.includes("google.") || host === "maps.app.goo.gl" || host === "goo.gl";

  if (!isGoogleMaps) {
    return src;
  }

  if (host === "maps.app.goo.gl" || host === "goo.gl") {
    throw new Error("Link short Google Maps tidak didukung. Pakai link Embed, koordinat (lat,lng), atau alamat lengkap.");
  }

  if (parsed.pathname.includes("/maps/embed")) {
    return src;
  }

  const qParams = ["q", "query", "destination", "ll"]
    .map((key) => parsed.searchParams.get(key))
    .filter((item): item is string => Boolean(item && item.trim()));

  const queryFromParams = qParams[0];
  if (queryFromParams) {
    return looksLikeCoordinates(queryFromParams)
      ? toGoogleEmbedQuery(queryFromParams)
      : toGoogleEmbedQuery(queryFromParams.trim());
  }

  const srcCoordinates = extractCoordinates(src);
  if (srcCoordinates) {
    return toGoogleEmbedQuery(srcCoordinates);
  }

  if (parsed.pathname.startsWith("/maps/place/")) {
    const placeSegment = decodeURIComponent(parsed.pathname.replace("/maps/place/", "").split("/")[0] ?? "").replace(/\+/g, " ").trim();
    if (placeSegment) {
      return toGoogleEmbedQuery(placeSegment);
    }
  }

  throw new Error("URL Maps belum bisa diproses. Gunakan link Embed, koordinat (lat,lng), atau alamat lengkap.");
}

async function ensureAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const profileRes = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("user_id", user.id)
    .maybeSingle();
  const profile = profileRes.data as { is_admin: boolean } | null;

  if (!profile?.is_admin) {
    throw new Error("Akses admin ditolak");
  }

  return supabase;
}

export async function signOutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function createGuest(formData: FormData) {
  const supabase = await ensureAdmin();
  const name = formData.get("name")?.toString() ?? "";
  const slug = formData.get("slug")?.toString() ?? "";
  const phone = formData.get("phone")?.toString() ?? null;
  const label = formData.get("label")?.toString() ?? null;

  const { error } = await supabase.from("guests").insert({ name, slug, phone, label });
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function deleteGuest(formData: FormData) {
  const supabase = await ensureAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;

  const { error } = await supabase.from("guests").delete().eq("id", id);
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function createGallery(formData: FormData) {
  const supabase = await ensureAdmin();
  const imageUrl = formData.get("imageUrl")?.toString() ?? "";
  ensureValidUrl(imageUrl, "URL foto");

  const { error } = await supabase.from("gallery").insert({
    image_url: imageUrl,
    caption: null,
    sort_order: Number(formData.get("sortOrder") ?? 0),
  });
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function deleteGallery(formData: FormData) {
  const supabase = await ensureAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;

  const { error } = await supabase.from("gallery").delete().eq("id", id);
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function createEvent(formData: FormData) {
  const supabase = await ensureAdmin();
  const venueAddress = formData.get("venueAddress")?.toString() ?? "";
  const normalizedMapUrl = normalizeMapUrl(formData.get("mapUrl")?.toString() ?? "", venueAddress);
  const eventType = formData.get("eventType")?.toString() ?? "akad";
  const titleByType = eventType === "resepsi" ? "Resepsi" : "Akad";

  const { error } = await supabase.from("events").insert({
    event_type: eventType,
    title: titleByType,
    event_date: formData.get("eventDate")?.toString(),
    start_time: formData.get("startTime")?.toString() || null,
    end_time: formData.get("endTime")?.toString() || null,
    venue_name: formData.get("venueName")?.toString(),
    venue_address: venueAddress,
    map_embed_url: normalizedMapUrl,
  });
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function deleteEvent(formData: FormData) {
  const supabase = await ensureAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;

  const { error } = await supabase.from("events").delete().eq("id", id);
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function createGift(formData: FormData) {
  const supabase = await ensureAdmin();
  const provider = normalizeGiftProvider(formData.get("bankName")?.toString() ?? "");
  const { error } = await supabase.from("gift_accounts").insert({
    bank_name: provider,
    account_name: formData.get("accountName")?.toString(),
    account_number: formData.get("accountNumber")?.toString(),
    qris_image_url: formData.get("qrisImageUrl")?.toString() || null,
  });
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function deleteGift(formData: FormData) {
  const supabase = await ensureAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;

  const { error } = await supabase.from("gift_accounts").delete().eq("id", id);
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function createStory(formData: FormData) {
  const supabase = await ensureAdmin();
  const { error } = await supabase.from("love_story").insert({
    title: formData.get("title")?.toString(),
    story_date: formData.get("storyDate")?.toString(),
    description: formData.get("description")?.toString(),
    sort_order: Number(formData.get("sortOrder") ?? 0),
  });
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function deleteStory(formData: FormData) {
  const supabase = await ensureAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;

  const { error } = await supabase.from("love_story").delete().eq("id", id);
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function upsertSetting(formData: FormData) {
  const supabase = await ensureAdmin();
  const key = formData.get("key")?.toString() ?? "";
  const valueRaw = formData.get("value")?.toString() ?? "";
  const isPublic = formData.get("isPublic")?.toString() === "on";

  let value: unknown = valueRaw;
  try {
    value = JSON.parse(valueRaw);
  } catch {
    value = valueRaw;
  }

  const { error } = await supabase
    .from("settings")
    .upsert(
      {
        key,
        value,
        is_public: isPublic,
      },
      { onConflict: "key" },
    );
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function upsertHeroSettings(formData: FormData) {
  const supabase = await ensureAdmin();

  const entries = [
    { key: "couple_groom", value: formData.get("coupleGroom")?.toString() ?? "" },
    { key: "couple_bride", value: formData.get("coupleBride")?.toString() ?? "" },
    { key: "hero_tagline", value: formData.get("heroTagline")?.toString() ?? "" },
    { key: "hero_badge", value: formData.get("heroBadge")?.toString() ?? "" },
    { key: "hero_label", value: formData.get("heroLabel")?.toString() ?? "" },
  ];

  const payload = entries.map((item) => ({
    key: item.key,
    value: item.value,
    is_public: true,
  }));

  const { error } = await supabase.from("settings").upsert(payload, { onConflict: "key" });
  assertNoError(error);

  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function clearMusicSettings() {
  const supabase = await ensureAdmin();

  const payload = [
    { key: "music_url", value: "", is_public: true },
    { key: "youtube_embed_url", value: "", is_public: true },
  ];

  const { error } = await supabase.from("settings").upsert(payload, { onConflict: "key" });
  assertNoError(error);

  revalidatePath("/admin");
  revalidatePublicInvitation();
}

export async function deleteRSVP(formData: FormData) {
  const supabase = await ensureAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;

  const { error } = await supabase.from("rsvp").delete().eq("id", id);
  assertNoError(error);
  revalidatePath("/admin");
  revalidatePublicInvitation();
}
