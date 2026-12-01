"use client";

import { useActionState } from "react";
import { loggInn, type LoginState } from "./actions";

export default function LoginSide() {
  const [state, action, venter] = useActionState<LoginState, FormData>(
    loggInn,
    null,
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Logg inn</h1>

      <form action={action} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium">E-post</span>
          <input
            name="epost"
            type="email"
            autoComplete="email"
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Passord</span>
          <input
            name="passord"
            type="password"
            autoComplete="current-password"
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>

        {state?.feil && (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.feil}
          </p>
        )}

        <button
          disabled={venter}
          className="w-full rounded bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          {venter ? "Logger inn …" : "Logg inn"}
        </button>
      </form>
    </div>
  );
}
