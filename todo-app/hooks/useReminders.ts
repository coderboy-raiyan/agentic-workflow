"use client";

import { format } from "date-fns";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import { notificationSupport, registerWorker, showSystemNotification, type Support } from "@/lib/notify";
import { dueReminders, MISSED_WINDOW, reminderKey } from "@/lib/tasks/reminders";
import type { Task } from "@/lib/tasks/types";

const KEY = "todo-app:alerts:v1";

type Stored = { enabledAt: number | null; sent: string[] };

function load(): Stored {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (data) return { enabledAt: data.enabledAt ?? null, sent: data.sent ?? [] };
  } catch {
    // start over
  }
  return { enabledAt: null, sent: [] };
}

const store = (data: Stored) => localStorage.setItem(KEY, JSON.stringify(data));

/** An alert shown inside the app, when a system notification is not possible. */
export type InAppAlert = { id: string; title: string; body: string; taskId?: string };

export function useReminders(tasks: Task[] | null, onOpen: (taskId: string) => void) {
  const [enabled, setEnabled] = useState(() => typeof window !== "undefined" && load().enabledAt !== null);
  const [support, setSupport] = useState<Support>(() => (typeof window === "undefined" ? "unsupported" : notificationSupport()));
  const [inApp, setInApp] = useState<InAppAlert[]>([]);
  const open = useRef(onOpen);
  // The server does not know the saved setting, so the first render must match it.
  const mounted = useMounted();

  useEffect(() => {
    open.current = onOpen;
  });

  const show = useCallback(async (alert: InAppAlert) => {
    if (await showSystemNotification(alert.title, alert.body, alert.id, alert.taskId)) return;
    setInApp((list) => [...list.filter((a) => a.id !== alert.id), alert]);
  }, []);

  const check = useCallback(async () => {
    if (!tasks) return;
    const run = async () => {
      const data = load();
      if (data.enabledAt === null) return;
      const now = Date.now();
      const due = dueReminders(tasks, now, data.enabledAt, new Set(data.sent));
      if (!due.length) return;
      // Record first, so nothing alerts twice. Old entries can no longer fire.
      const keys = due.map(reminderKey);
      const recent = data.sent.filter((key) => Number(key.split("@")[1]) >= now - MISSED_WINDOW);
      store({ ...data, sent: [...recent, ...keys] });
      const [first] = due;
      await show(
        due.length === 1
          ? { id: keys[0], title: first.title, body: `Due ${format(new Date(first.dueAt), "EEE d MMM, HH:mm")}`, taskId: first.id }
          : { id: keys.join("|"), title: `${due.length} tasks need your attention`, body: due.map((t) => t.title).join(", ") },
      );
    };
    // The lock stops two open tabs from both alerting.
    if (navigator.locks) await navigator.locks.request("agenda-reminders", run);
    else await run();
  }, [tasks, show]);

  useEffect(() => {
    if (!enabled) return;
    const tick = () => void check();
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 15_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [enabled, check]);

  // A notification click reaches an open app as a message from the service worker.
  useEffect(() => {
    void registerWorker();
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === "open-task") open.current(e.data.taskId);
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    navigator.serviceWorker.startMessages();
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, []);

  // A notification click with the app closed opens it at /?task=<id>.
  const loaded = tasks !== null;
  useEffect(() => {
    if (!loaded) return;
    const timer = window.setTimeout(() => {
      const url = new URL(window.location.href);
      const id = url.searchParams.get("task");
      if (!id) return;
      url.searchParams.delete("task");
      window.history.replaceState(null, "", url);
      open.current(id);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loaded]);

  const turnOn = async () => {
    // Ask only now, from the user's own click.
    if (notificationSupport() === "default") await Notification.requestPermission().catch(() => {});
    setSupport(notificationSupport());
    store({ ...load(), enabledAt: Date.now() });
    setEnabled(true);
  };
  const turnOff = () => {
    store({ ...load(), enabledAt: null });
    setEnabled(false);
    setInApp([]);
  };

  return {
    enabled: mounted && enabled,
    support,
    turnOn,
    turnOff,
    refreshSupport: () => setSupport(notificationSupport()),
    test: () => show({ id: `test-${Date.now()}`, title: "Test alert", body: "Task alerts will look like this." }),
    inApp,
    dismiss: (id: string) => setInApp((list) => list.filter((a) => a.id !== id)),
  };
}
