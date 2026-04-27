"use client";

import { useEffect } from "react";

export function ThemeSync() {
  useEffect(() => {
    const stored = localStorage.getItem("theme_mode");
    const isDark = stored ? stored === "dark" : true;
    document.documentElement.classList.toggle("dark", isDark);
    if (!stored) {
      localStorage.setItem("theme_mode", "dark");
    }
  }, []);

  return null;
}
