"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/utils";

export function ShareInvitationButton({ url }: { url: string }) {
  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: "Undangan Pernikahan",
        text: "Kami mengundang Anda di hari bahagia kami.",
        url,
      });
      return;
    }

    await copyToClipboard(url);
    toast.success("Link undangan berhasil disalin");
  };

  return (
    <Button type="button" variant="outline" onClick={handleShare}>
      <Share2 className="mr-2 size-4" />
      Share Undangan
    </Button>
  );
}
