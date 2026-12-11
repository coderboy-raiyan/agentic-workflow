"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { TasksProvider } from "@/state/TasksProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <TasksProvider>{children}</TasksProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
