"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function normalizeGiftProvider(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

function getGiftLogo(provider: string) {
  const normalized = normalizeGiftProvider(provider);
  const logoMap: Record<string, string> = {
    BCA: "/logos/bca.svg",
    BRI: "/logos/bri.svg",
    BNI: "/logos/bni.svg",
    MANDIRI: "/logos/mandiri.svg",
    BSI: "/logos/bsi.svg",
    SHOPEEPAY: "/logos/shopeepay.svg",
    DANA: "/logos/dana.svg",
    GOPAY: "/logos/gopay.svg",
  };

  return logoMap[normalized] ?? null;
}

type GiftCardProps = {
  bankName: string;
  accountNumber: string;
  accountName: string;
  qrisImageUrl?: string | null;
};

export function GiftCard({ bankName, accountNumber, accountName, qrisImageUrl }: GiftCardProps) {
  const [copied, setCopied] = useState(false);
  const logoUrl = getGiftLogo(bankName);

  const copyAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className="glass interactive-card">
      <CardContent className="space-y-3 p-6">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={bankName}
            className="h-10 w-auto rounded-md border border-border bg-white p-1"
          />
        ) : null}
        <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">{normalizeGiftProvider(bankName)}</p>
        <p className="text-xl font-semibold">{accountNumber}</p>
        <p className="text-sm text-muted-foreground">a.n {accountName}</p>
        <Button type="button" variant="outline" size="sm" onClick={copyAccountNumber}>
          {copied ? <Check className="mr-2 size-4" /> : <Copy className="mr-2 size-4" />}
          {copied ? "Tersalin" : "Copy No. Rekening"}
        </Button>
        {qrisImageUrl ? <img src={qrisImageUrl} alt="QRIS" className="mt-2 h-48 w-full rounded-xl border border-border object-contain p-2" /> : null}
      </CardContent>
    </Card>
  );
}
