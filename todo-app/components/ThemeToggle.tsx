"use client";

import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/useMounted";
import { MoonIcon, SunIcon, SystemIcon } from "./icons";

const ORDER = ["system", "light", "dark"] as const;
const ICONS = { system: SystemIcon, light: SunIcon, dark: MoonIcon };

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // The stored theme is unknown on the server.
  const mounted = useMounted();
  const current = (mounted && ORDER.find((t) => t === theme)) || "system";
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
  const Icon = ICONS[current];

  return (
    <button type="button" className="btn size-10 p-0!" onClick={() => setTheme(next)} aria-label={`Theme: ${current}. Switch to ${next}`} title={`Theme: ${current}`}>
      <Icon className="size-[18px]" />
    </button>
  );
}
