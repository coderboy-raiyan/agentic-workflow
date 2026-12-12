"use client";

import { useEffect, useRef } from "react";

type Props = {
  confirmLabel: string;
  onBack: () => void;
  onConfirm: () => void;
  children: React.ReactNode;
};

/** "Are you sure?" step shown inside an open dialog. */
export function Confirm({ confirmLabel, onBack, onConfirm, children }: Props) {
  const confirm = useRef<HTMLButtonElement>(null);

  // The button that opened this step is gone, so focus has to move here.
  useEffect(() => {
    confirm.current?.focus();
  }, []);

  return (
    <div className="space-y-4">
      {children}
      <div className="flex items-center justify-end gap-3 pt-1">
        <button type="button" onClick={onBack} className="btn">Back</button>
        <button ref={confirm} type="button" onClick={onConfirm} className="btn btn-accent">{confirmLabel}</button>
      </div>
    </div>
  );
}
