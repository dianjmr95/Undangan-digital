"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { id } from "date-fns/locale";

export function CountdownTimer({ targetDate }: { targetDate: string }) {
  const target = useMemo(() => new Date(targetDate), [targetDate]);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setNow(new Date()), 0);
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  if (!now) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-sm text-muted-foreground">Menghitung mundur...</p>
        <div className="grid grid-cols-4 gap-2">
          {["Hari", "Jam", "Menit", "Detik"].map((label) => (
            <div key={label} className="glass rounded-xl p-3">
              <p className="text-2xl font-bold text-primary">--</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    return <p className="text-center text-sm text-muted-foreground">Hari bahagia telah tiba.</p>;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return (
    <div className="space-y-3 text-center">
      <p className="text-sm text-muted-foreground">
        {formatDistanceToNowStrict(target, { addSuffix: true, locale: id })}
      </p>
      <div className="grid grid-cols-4 gap-2">
        {[
          ["Hari", days],
          ["Jam", hours],
          ["Menit", minutes],
          ["Detik", seconds],
        ].map(([label, value]) => (
          <div key={label} className="glass rounded-xl p-3">
            <p className="text-2xl font-bold text-primary">{value}</p>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
