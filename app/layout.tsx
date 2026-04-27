import type { Metadata } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ThemeSync } from "@/components/theme-sync";
import "./globals.css";

const heading = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://example-undangan.vercel.app"),
  title: {
    default: "Undangan Pernikahan Modern",
    template: "%s | Undangan Pernikahan",
  },
  description:
    "Undangan pernikahan digital modern, elegan, dan personal dengan RSVP realtime.",
  openGraph: {
    title: "Undangan Pernikahan Digital Premium",
    description:
      "Undangan pernikahan digital modern, elegan, dan personal dengan RSVP realtime.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className="scroll-smooth">
      <body className={`${heading.variable} ${body.variable} bg-background text-foreground antialiased`}>
        <ThemeSync />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
