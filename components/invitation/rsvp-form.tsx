"use client";

import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { rsvpSchema } from "@/lib/validators";
import { submitRSVP } from "@/app/invitation/actions";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type RSVPValues = z.infer<typeof rsvpSchema>;

export function RSVPForm({ guestSlug }: { guestSlug?: string }) {
  const [state, action, pending] = useActionState(submitRSVP, { ok: false, message: "" });
  const form = useForm<RSVPValues>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      guestSlug,
      fullName: "",
      whatsapp: "",
      attendanceCount: 1,
      attendanceStatus: "hadir",
      message: "",
    },
  });

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) {
      toast.success(state.message);
      form.reset({ ...form.getValues(), fullName: "", whatsapp: "", message: "" });
    } else {
      toast.error(state.message);
    }
  }, [state, form]);

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-border p-5">
      <input type="hidden" name="guestSlug" value={guestSlug ?? ""} />
      <div className="space-y-2">
        <Label htmlFor="fullName">Nama Lengkap</Label>
        <Input id="fullName" {...form.register("fullName")} name="fullName" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="whatsapp">Nomor WhatsApp</Label>
        <Input id="whatsapp" {...form.register("whatsapp")} name="whatsapp" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="attendanceCount">Jumlah Tamu Hadir</Label>
          <Input
            id="attendanceCount"
            type="number"
            min={0}
            max={20}
            {...form.register("attendanceCount", { valueAsNumber: true })}
            name="attendanceCount"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="attendanceStatus">Status Kehadiran</Label>
          <select
            id="attendanceStatus"
            {...form.register("attendanceStatus")}
            name="attendanceStatus"
            className="flex h-10 w-full rounded-md border border-border bg-card px-3 py-2 text-sm"
          >
            <option value="hadir">Hadir</option>
            <option value="tidak_hadir">Tidak Hadir</option>
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="message">Ucapan / Doa</Label>
        <Textarea id="message" {...form.register("message")} name="message" />
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Mengirim..." : "Kirim RSVP"}
      </Button>
    </form>
  );
}
