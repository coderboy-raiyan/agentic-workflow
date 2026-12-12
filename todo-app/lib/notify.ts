/** Thin wrapper around the browser's notification APIs. */

export type Support = "granted" | "default" | "denied" | "insecure" | "ios-install" | "unsupported";

export function notificationSupport(): Support {
  if (!window.isSecureContext) return "insecure";
  if (!("Notification" in window)) {
    // iPhone and iPad only offer notifications to apps on the Home Screen.
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    return ios ? "ios-install" : "unsupported";
  }
  return Notification.permission;
}

export function registerWorker() {
  if (!("serviceWorker" in navigator)) return Promise.resolve(null);
  return navigator.serviceWorker.register("/sw.js").then(
    () => navigator.serviceWorker.ready,
    () => null,
  );
}

/** Returns false when no system notification could be shown. */
export async function showSystemNotification(title: string, body: string, tag: string, taskId?: string) {
  if (notificationSupport() !== "granted") return false;
  const options: NotificationOptions = { body, tag, icon: "/icon-192.png", badge: "/badge.png", data: { taskId } };
  try {
    const registration = await registerWorker();
    // Android only allows notifications through a service worker.
    if (registration) await registration.showNotification(title, options);
    else new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}
