"use client";

import type { Support } from "@/lib/notify";

const HELP: Record<Support, string> = {
  granted: "Alerts arrive as notifications on this device.",
  default: "Your browser will ask for permission to show notifications.",
  denied: "Notifications are blocked for this site. Allow them in your browser's site settings. Until then, alerts show inside Agenda.",
  insecure: "Notifications need a secure (https) address. On this one, alerts show inside Agenda.",
  "ios-install": "On iPhone and iPad, first add Agenda to your Home Screen (Share, then Add to Home Screen, iOS 16.4 or later) and open it from there. In the browser, alerts show inside Agenda.",
  unsupported: "This browser has no notifications, so alerts show inside Agenda.",
};

type Props = {
  enabled: boolean;
  support: Support;
  onTurnOn: () => void;
  onTurnOff: () => void;
  onTest: () => void;
};

export function AlertSettings({ enabled, support, onTurnOn, onTurnOff, onTest }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm">
        Task alerts are <strong>{enabled ? "on" : "off"}</strong>. Each task alerts 5 minutes before its time unless you change it under “Remind me”.
      </p>
      <p className="text-sm text-ink-2">{HELP[support]}</p>
      <p className="text-sm text-ink-3">
        Alerts only arrive while Agenda is open, including in a background tab. If it was closed or your phone paused it, you see missed alerts when you return.
      </p>
      <div className="flex items-center justify-end gap-3 pt-1">
        {enabled && <button type="button" onClick={onTest} className="btn">Send a test</button>}
        <button type="button" onClick={enabled ? onTurnOff : onTurnOn} className="btn btn-accent">
          {enabled ? "Turn alerts off" : "Turn alerts on"}
        </button>
      </div>
    </div>
  );
}
