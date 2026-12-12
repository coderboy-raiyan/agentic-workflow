// Only shows and handles task alerts; it does not cache anything.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const taskId = event.notification.data?.taskId;
  event.waitUntil(
    (async () => {
      const [client] = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      if (client) {
        await client.focus();
        if (taskId) client.postMessage({ type: "open-task", taskId });
      } else {
        await self.clients.openWindow(taskId ? `/?task=${encodeURIComponent(taskId)}` : "/");
      }
    })(),
  );
});
