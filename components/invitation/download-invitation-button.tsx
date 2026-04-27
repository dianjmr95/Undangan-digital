"use client";

import { Download } from "lucide-react";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";

export function DownloadInvitationButton({ targetId }: { targetId: string }) {
  const handleDownload = async () => {
    const element = document.getElementById(targetId);
    if (!element) return;

    const dataUrl = await toPng(element, { cacheBust: true });
    const link = document.createElement("a");
    link.download = "undangan-pernikahan.png";
    link.href = dataUrl;
    link.click();
  };

  return (
    <Button type="button" variant="outline" onClick={handleDownload}>
      <Download className="mr-2 size-4" />
      Download Gambar
    </Button>
  );
}
