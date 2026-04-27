import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(_: Request, context: { params: Promise<{ guestId: string }> }) {
  const { guestId } = await context.params;

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("guests")
      .update({ checked_in_at: new Date().toISOString() })
      .eq("id", guestId);

    if (error) {
      return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, message: "Check-in berhasil dicatat" });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error instanceof Error ? error.message : "Gagal check-in" }, { status: 500 });
  }
}
