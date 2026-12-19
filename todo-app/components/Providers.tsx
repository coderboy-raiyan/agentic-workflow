"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { TasksProvider } from "@/state/TasksProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
        <TasksProvider>{children}</TasksProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
