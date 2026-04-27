"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function GuestQRCode({ value }: { value: string }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    void QRCode.toDataURL(value, {
      width: 200,
      margin: 1,
      color: {
        dark: "#5f4521",
        light: "#ffffff",
      },
    }).then(setSrc);
  }, [value]);

  if (!src) return null;

  return <img src={src} alt="QR Check-in Tamu" className="size-36 rounded-xl border border-border bg-white p-2" />;
}
