import { z } from "zod";

export const rsvpSchema = z.object({
  guestSlug: z.string().optional(),
  fullName: z.string().min(3, "Nama minimal 3 karakter"),
  whatsapp: z.string().min(9, "Nomor WhatsApp tidak valid"),
  attendanceCount: z.number().int().min(0).max(20),
  attendanceStatus: z.enum(["hadir", "tidak_hadir"]),
  message: z.string().max(500).optional(),
});

export const wishSchema = z.object({
  guestSlug: z.string().optional(),
  name: z.string().min(2),
  message: z.string().min(4).max(500),
});

export const adminLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});
