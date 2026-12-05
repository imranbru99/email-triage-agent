"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/types";

export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Saving…",
  className,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className={className ?? "form-grid"}>
      {children}
      {state?.error ? (
        <p className="banner bad" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.message ? (
        <p className="banner good" role="status">
          {state.message}
        </p>
      ) : null}
      <div className="form-row">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
