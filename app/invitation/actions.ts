"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { rsvpSchema, wishSchema } from "@/lib/validators";

export async function submitRSVP(_: unknown, formData: FormData) {
  const parsed = rsvpSchema.safeParse({
    guestSlug: formData.get("guestSlug")?.toString(),
    fullName: formData.get("fullName")?.toString(),
    whatsapp: formData.get("whatsapp")?.toString(),
    attendanceCount: Number(formData.get("attendanceCount") ?? 0),
    attendanceStatus: formData.get("attendanceStatus")?.toString(),
    message: formData.get("message")?.toString(),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data RSVP tidak valid" };
  }

  const supabase = await createClient();

  let guestId: string | null = null;
  if (parsed.data.guestSlug) {
    const guestRes = await supabase.from("guests").select("id").eq("slug", parsed.data.guestSlug).maybeSingle();
    guestId = guestRes.data?.id ?? null;
  }

  const { error } = await supabase.from("rsvp").insert({
    guest_id: guestId,
    full_name: parsed.data.fullName,
    whatsapp: parsed.data.whatsapp,
    attendance_count: parsed.data.attendanceCount,
    attendance_status: parsed.data.attendanceStatus,
    message: parsed.data.message || null,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath(`/invitation/${parsed.data.guestSlug ?? "tamu-undangan"}`);
  return { ok: true, message: "RSVP berhasil dikirim" };
}

export async function submitWish(_: unknown, formData: FormData) {
  const parsed = wishSchema.safeParse({
    guestSlug: formData.get("guestSlug")?.toString(),
    name: formData.get("name")?.toString(),
    message: formData.get("message")?.toString(),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Ucapan tidak valid" };
  }

  const supabase = await createClient();

  let guestId: string | null = null;
  if (parsed.data.guestSlug) {
    const guestRes = await supabase.from("guests").select("id").eq("slug", parsed.data.guestSlug).maybeSingle();
    guestId = guestRes.data?.id ?? null;
  }

  const { error } = await supabase.from("wishes").insert({
    guest_id: guestId,
    name: parsed.data.name,
    message: parsed.data.message,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath(`/invitation/${parsed.data.guestSlug ?? "tamu-undangan"}`);
  return { ok: true, message: "Ucapan berhasil dikirim" };
}
