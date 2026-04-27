"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Download, Search } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminData } from "@/services/queries";
import {
  clearMusicSettings,
  createEvent,
  createGallery,
  createGift,
  createGuest,
  createStory,
  deleteEvent,
  deleteGallery,
  deleteGift,
  deleteGuest,
  deleteRSVP,
  deleteStory,
  signOutAdmin,
  upsertHeroSettings,
  upsertSetting,
} from "@/app/admin/actions";

const GIFT_PROVIDER_OPTIONS = ["BCA", "BRI", "BNI", "MANDIRI", "BSI", "SHOPEEPAY", "DANA", "GOPAY"] as const;

export function AdminDashboard({ data }: { data: AdminData }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "hadir" | "tidak_hadir">("all");

  const filteredRSVP = data.rsvp.filter((item) => {
    const q = query.toLowerCase();
    const matchSearch = item.full_name.toLowerCase().includes(q) || item.whatsapp.includes(q);
    const matchFilter = filter === "all" ? true : item.attendance_status === filter;
    return matchSearch && matchFilter;
  });

  const exportCSV = () => {
    const csv = Papa.unparse(
      filteredRSVP.map((item) => ({
        nama: item.full_name,
        whatsapp: item.whatsapp,
        jumlah_hadir: item.attendance_count,
        status: item.attendance_status,
        ucapan: item.message ?? "",
      })),
    );

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "rsvp-export.csv");
    link.click();
  };

  const chartData = [
    { name: "Hadir", value: data.stats.total_hadir },
    { name: "Tidak Hadir", value: data.stats.total_tidak_hadir },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="heading-script text-4xl text-primary">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Kelola seluruh data undangan digital</p>
        </div>
        <form action={signOutAdmin}>
          <Button type="submit" variant="outline">Logout</Button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Total Tamu" value={data.stats.total_guests} />
        <StatCard title="Total RSVP" value={data.stats.total_rsvp} />
        <StatCard title="Total Hadir" value={data.stats.total_hadir} />
        <StatCard title="Tidak Hadir" value={data.stats.total_tidak_hadir} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Analytics Kehadiran</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <XAxis dataKey="name" />
                <Tooltip />
                <Area type="monotone" dataKey="value" fill="#d8b26f" stroke="#b68a44" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>RSVP List</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[250px] flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Cari nama / WhatsApp" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <select className="h-10 rounded-md border border-border bg-card px-3 text-sm" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="all">Semua</option>
              <option value="hadir">Hadir</option>
              <option value="tidak_hadir">Tidak Hadir</option>
            </select>
            <Button type="button" variant="outline" onClick={exportCSV}>
              <Download className="mr-2 size-4" />Export
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>WhatsApp</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRSVP.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.full_name}</TableCell>
                    <TableCell>{item.whatsapp}</TableCell>
                    <TableCell>{item.attendance_count}</TableCell>
                    <TableCell>
                      <Badge>{item.attendance_status === "hadir" ? "Hadir" : "Tidak Hadir"}</Badge>
                    </TableCell>
                    <TableCell>
                      <form action={deleteRSVP}>
                        <input type="hidden" name="id" value={item.id} />
                        <Button type="submit" variant="ghost" size="sm">Hapus</Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <CrudSection title="Kelola Tamu" form={
        <form action={createGuest} className="grid gap-3 md:grid-cols-4">
          <Input name="name" placeholder="Nama tamu" required />
          <Input name="slug" placeholder="bapak-ahmad" required />
          <Input name="phone" placeholder="0812xxxx" />
          <Button type="submit">Tambah Tamu</Button>
        </form>
      } list={
        <GuestList guests={data.guests} onDelete={deleteGuest} />
      } />

      <CrudSection title="Kelola Gallery" form={
        <form action={createGallery} className="grid gap-3 md:grid-cols-4">
          <Input name="imageUrl" type="url" placeholder="https://contoh.com/foto.jpg" required />
          <Input name="sortOrder" type="number" placeholder="Urutan" defaultValue={0} />
          <Button type="submit" className="md:col-span-2">Tambah Foto</Button>
        </form>
      } list={
        <SimpleList
          items={data.gallery.map((item) => ({ id: item.id, label: item.image_url, subLabel: `Sort: ${item.sort_order}` }))}
          onDelete={deleteGallery}
        />
      } />

      <CrudSection title="Kelola Event" form={
        <form action={createEvent} className="grid gap-3 md:grid-cols-3">
          <select name="eventType" className="h-10 rounded-md border border-border bg-card px-3 text-sm" defaultValue="akad">
            <option value="akad">Akad</option>
            <option value="resepsi">Resepsi</option>
          </select>
          <Input name="eventDate" type="datetime-local" required />
          <Input name="startTime" placeholder="08:00 WIB" />
          <Input name="endTime" placeholder="10:00 WIB" />
          <Input name="venueName" placeholder="Nama venue" required />
          <Input name="venueAddress" placeholder="Alamat venue" required />
          <Input name="mapUrl" type="text" placeholder='Link Google Maps / src embed / kode <iframe ...>' />
          <Button type="submit" className="md:col-span-3">Tambah Event</Button>
        </form>
      } list={
        <SimpleList
          items={data.events.map((item) => ({ id: item.id, label: `${item.title} (${item.event_type})`, subLabel: item.venue_name }))}
          onDelete={deleteEvent}
        />
      } />

      <CrudSection title="Kelola Amplop Digital" form={
        <form action={createGift} className="grid gap-3 md:grid-cols-4">
          <select name="bankName" className="h-10 rounded-md border border-border bg-card px-3 text-sm" defaultValue={GIFT_PROVIDER_OPTIONS[0]} required>
            {GIFT_PROVIDER_OPTIONS.map((provider) => (
              <option key={provider} value={provider}>{provider}</option>
            ))}
          </select>
          <Input name="accountName" placeholder="Atas nama" required />
          <Input name="accountNumber" placeholder="Nomor rekening" required />
          <Input name="qrisImageUrl" placeholder="URL QRIS" />
          <Button type="submit" className="md:col-span-4">Tambah Rekening</Button>
        </form>
      } list={
        <SimpleList
          items={data.gifts.map((item) => ({ id: item.id, label: `${item.bank_name} - ${item.account_number}`, subLabel: item.account_name }))}
          onDelete={deleteGift}
        />
      } />

      <CrudSection title="Kelola Love Story" form={
        <form action={createStory} className="grid gap-3 md:grid-cols-4">
          <Input name="title" placeholder="Judul" required />
          <Input name="storyDate" type="date" required />
          <Input name="sortOrder" type="number" defaultValue={0} placeholder="Urutan" />
          <Input name="description" placeholder="Cerita" required />
          <Button type="submit" className="md:col-span-4">Tambah Story</Button>
        </form>
      } list={
        <SimpleList
          items={data.stories.map((item) => ({ id: item.id, label: item.title, subLabel: item.description }))}
          onDelete={deleteStory}
        />
      } />

      <Card>
        <CardHeader>
          <CardTitle>Hero Section</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={upsertHeroSettings} className="grid gap-3 md:grid-cols-2">
            <Input name="coupleGroom" placeholder="Nama mempelai pria" defaultValue={getSettingText(data, "couple_groom", "Arya")} required />
            <Input name="coupleBride" placeholder="Nama mempelai wanita" defaultValue={getSettingText(data, "couple_bride", "Anindya")} required />
            <Input name="heroBadge" placeholder="Badge kiri atas (opsional, kosongkan untuk sembunyikan)" defaultValue={getSettingText(data, "hero_badge", "")} />
            <Input name="heroLabel" placeholder="Label atas nama" defaultValue={getSettingText(data, "hero_label", "The Wedding Of")} required />
            <Input
              name="heroTagline"
              placeholder="Kalimat pembuka"
              defaultValue={getSettingText(data, "hero_tagline", "Dengan memohon rahmat dan ridho Allah SWT")}
              required
            />
            <Button type="submit">Simpan Hero</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Settings & Music</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={upsertSetting} className="grid gap-3 md:grid-cols-[1fr_2fr_auto]">
            <Input name="key" placeholder="key contoh: music_url" required />
            <Input name="value" placeholder='value contoh: "/music/wedding.mp3" atau {"x":1}' required />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isPublic" defaultChecked />
              Public
            </label>
            <Button type="submit" className="md:col-span-3">Simpan Setting</Button>
          </form>
          <form action={clearMusicSettings}>
            <Button type="submit" variant="destructive">Hapus Lagu</Button>
          </form>
          <div className="mt-4 space-y-2">
            {data.settings.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-muted p-3 text-sm">
                <p className="font-semibold">{item.key}</p>
                <p className="text-muted-foreground">{typeof item.value === "string" ? item.value : JSON.stringify(item.value)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getSettingText(data: AdminData, key: string, fallback = "") {
  const setting = data.settings.find((item) => item.key === key);
  if (!setting) return fallback;
  return typeof setting.value === "string" ? setting.value : JSON.stringify(setting.value);
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardContent className="space-y-2 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{title}</p>
        <p className="text-3xl font-bold text-primary">{value}</p>
      </CardContent>
    </Card>
  );
}

function CrudSection({ title, form, list }: { title: string; form: React.ReactNode; list: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {form}
        {list}
      </CardContent>
    </Card>
  );
}

function normalizeWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function GuestList({
  guests,
  onDelete,
}: {
  guests: AdminData["guests"];
  onDelete: (formData: FormData) => void;
}) {
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  return (
    <div className="space-y-2">
      {guests.map((guest) => {
        const invitationUrl = `${origin}/invitation/${encodeURIComponent(guest.slug)}`;
        const waNumber = guest.phone ? normalizeWhatsAppNumber(guest.phone) : "";
        const waMessage = `Assalamu'alaikum ${guest.name}, kami mengundang Anda untuk menghadiri acara pernikahan kami. Berikut link undangannya: ${invitationUrl}`;
        const waLink = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}` : "";

        return (
          <div key={guest.id} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted p-3">
            <div>
              <p className="font-medium">{guest.name} ({guest.slug})</p>
              <p className="text-xs text-muted-foreground">{guest.phone ?? "-"}</p>
            </div>
            <div className="flex items-center gap-2">
              {waLink ? (
                <a href={waLink} target="_blank" rel="noopener noreferrer">
                  <Button type="button" variant="outline" size="sm">Kirim WA</Button>
                </a>
              ) : (
                <Button type="button" variant="outline" size="sm" disabled>Kirim WA</Button>
              )}
              <form action={onDelete}>
                <input type="hidden" name="id" value={guest.id} />
                <Button type="submit" variant="ghost" size="sm">Hapus</Button>
              </form>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SimpleList({
  items,
  onDelete,
}: {
  items: Array<{ id: string; label: string; subLabel: string }>;
  onDelete: (formData: FormData) => void;
}) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted p-3">
          <div>
            <p className="font-medium">{item.label}</p>
            <p className="text-xs text-muted-foreground">{item.subLabel}</p>
          </div>
          <form action={onDelete}>
            <input type="hidden" name="id" value={item.id} />
            <Button type="submit" variant="ghost" size="sm">Hapus</Button>
          </form>
        </div>
      ))}
    </div>
  );
}
