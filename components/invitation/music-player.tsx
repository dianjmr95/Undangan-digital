"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type MusicPlayerProps = {
  src?: string;
  youtubeUrl?: string;
};

function getYouTubeVideoId(input: string) {
  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return url.pathname.split("/").filter(Boolean)[0] ?? null;
    }

    if (host.includes("youtube.com")) {
      if (url.pathname === "/watch") {
        return url.searchParams.get("v");
      }

      if (url.pathname.startsWith("/embed/")) {
        return url.pathname.split("/")[2] ?? null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function buildYouTubeEmbedUrl(input: string) {
  try {
    const url = new URL(input);
    if (url.pathname.startsWith("/embed/")) {
      return input;
    }
  } catch {
    return null;
  }

  const videoId = getYouTubeVideoId(input);
  if (!videoId) return null;

  return `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}`;
}

export function MusicPlayer({ src, youtubeUrl }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const youtubeEmbedUrl = useMemo(
    () => (youtubeUrl ? buildYouTubeEmbedUrl(youtubeUrl) : null),
    [youtubeUrl],
  );

  useEffect(() => {
    if (youtubeUrl) return;

    if (!src) return;

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.35;
    audioRef.current = audio;

    const start = async () => {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    };

    void start();

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [src, youtubeUrl]);

  const toggle = async () => {
    if (youtubeUrl) {
      setPlaying((prev) => !prev);
      return;
    }

    if (!audioRef.current) return;

    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      return;
    }

    try {
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <>
      <Button type="button" variant="secondary" size="icon" onClick={toggle} aria-label="Toggle music">
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </Button>
      {youtubeUrl && youtubeEmbedUrl && playing ? (
        <iframe
          title="YouTube Music"
          src={youtubeEmbedUrl}
          allow="autoplay; encrypted-media"
          className="hidden"
        />
      ) : null}
    </>
  );
}
