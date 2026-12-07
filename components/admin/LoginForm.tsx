"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/adminpanel/actions";
import { leafClass } from "@/components/ui/LeafButton";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="mt-8 space-y-6">
      <div className="field">
        <label htmlFor="password">Парола</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required autoFocus />
      </div>
      {state?.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className={leafClass("dark", "md", "w-full justify-between")} disabled={pending}>
        <span>{pending ? "Вход" : "Влезте"}</span>
        <span className="stem" aria-hidden="true" />
      </button>
    </form>
  );
}
