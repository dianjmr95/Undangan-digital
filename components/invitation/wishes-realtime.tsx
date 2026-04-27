"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { submitWish } from "@/app/invitation/actions";
import { createClient } from "@/lib/supabase/browser";
import { Wish } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function WishesRealtime({ initialData, guestSlug }: { initialData: Wish[]; guestSlug?: string }) {
  const [state, action, pending] = useActionState(submitWish, { ok: false, message: "" });
  const [wishes, setWishes] = useState(initialData);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("wishes-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "wishes" }, (payload) => {
        setWishes((prev) => [payload.new as Wish, ...prev].slice(0, 50));
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form action={action} className="space-y-4 rounded-2xl border border-border p-5">
        <input type="hidden" name="guestSlug" value={guestSlug ?? ""} />
        <div className="space-y-2">
          <Label htmlFor="wishName">Nama</Label>
          <Input id="wishName" name="name" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="wishMessage">Ucapan</Label>
          <Textarea id="wishMessage" name="message" required />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Mengirim..." : "Kirim Ucapan"}
        </Button>
      </form>

      <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-2xl border border-border p-4">
        {wishes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada ucapan.</p>
        ) : (
          wishes.map((item) => (
            <div key={item.id} className="rounded-xl bg-muted p-3">
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-muted-foreground">{item.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
