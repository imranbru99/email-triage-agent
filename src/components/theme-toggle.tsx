"use client";

import { useEffect, useState } from "react";

type ThemeChoice = "light" | "dark" | "system";

function applyTheme(theme: ThemeChoice) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("lumen-theme", theme);
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeChoice>("system");

  useEffect(() => {
    const saved = localStorage.getItem("lumen-theme");
    if (saved === "light" || saved === "dark" || saved === "system") setTheme(saved);
  }, []);

  function cycle() {
    const next: ThemeChoice = theme === "system" ? "dark" : theme === "dark" ? "light" : "system";
    setTheme(next);
    applyTheme(next);
  }

  const label = theme === "dark" ? "Dark" : theme === "light" ? "Light" : "System";
  return (
    <button type="button" className="theme-toggle" onClick={cycle} aria-label={`Color theme is ${label}. Activate to change it.`}>
      {label}
    </button>
  );
}

export function ThemeSync({ theme }: { theme?: string | null }) {
  useEffect(() => {
    if (theme === "light" || theme === "dark" || theme === "system") applyTheme(theme);
  }, [theme]);
  return null;
}
