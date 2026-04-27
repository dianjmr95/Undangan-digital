"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type OpeningGateProps = {
  guestName: string;
  bride: string;
  groom: string;
  children: React.ReactNode;
};

export function OpeningGate({ guestName, bride, groom, children }: OpeningGateProps) {
  const [opened, setOpened] = useState(false);

  if (opened) {
    return <>{children}</>;
  }

  return (
    <main className="section flex min-h-screen items-center justify-center py-10">
      <div className="glass interactive-card reveal w-full max-w-2xl rounded-3xl p-8 text-center shadow-xl md:p-12">
        <p className="reveal reveal-1 text-xs uppercase tracking-[0.28em] text-muted-foreground">Undangan Pernikahan</p>
        <h1 className="heading-script reveal reveal-2 mt-4 text-5xl text-primary sm:text-6xl">{groom} & {bride}</h1>
        <p className="reveal reveal-3 mt-8 text-xs uppercase tracking-[0.2em] text-muted-foreground">Kepada Yth.</p>
        <p className="reveal reveal-4 mt-2 text-2xl font-semibold">{guestName}</p>
        <p className="reveal reveal-5 mt-4 text-sm text-muted-foreground">
          Dengan segala hormat, kami mengundang Anda untuk membuka undangan digital ini.
        </p>
        <Button type="button" className="button-breathe mt-8 px-8" onClick={() => setOpened(true)}>
          Buka Undangan
        </Button>
      </div>
    </main>
  );
}
