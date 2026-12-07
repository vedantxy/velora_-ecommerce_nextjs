"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { registerAction } from "@/actions/auth.actions";
import type { ActionResult } from "@/types";

const initialState: ActionResult = {
  success: false,
  message: "",
};

export function RegisterFormClient({ googleEnabled }: { googleEnabled: boolean }) {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState
  );

  // Controlled inputs preserve submitted values on validation failure
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#E6DFD3] bg-white p-8 shadow-sm space-y-6">
      <div className="text-center space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Join Velora
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900">
          Create Account
        </h1>
        <p className="text-xs text-zinc-500">
          Enjoy seamless checkout, order tracking, and verified reviews.
        </p>
      </div>

      <form action={formAction} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="reg-name"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.name)}
            aria-describedby={state.fieldErrors?.name ? "reg-name-error" : undefined}
            placeholder="Aarav Mehta"
            className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
          />
          {state.fieldErrors?.name && (
            <p id="reg-name-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.email)}
            aria-describedby={state.fieldErrors?.email ? "reg-email-error" : undefined}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
          />
          {state.fieldErrors?.email && (
            <p id="reg-email-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
          >
            Password
          </label>
          <input
            id="reg-password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.password)}
            aria-describedby={state.fieldErrors?.password ? "reg-password-error" : undefined}
            placeholder="At least 6 characters"
            className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
          />
          {state.fieldErrors?.password && (
            <p id="reg-password-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
          >
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
            aria-describedby={
              state.fieldErrors?.confirmPassword ? "reg-confirm-error" : undefined
            }
            placeholder="Repeat password"
            className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
          />
          {state.fieldErrors?.confirmPassword && (
            <p id="reg-confirm-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        {state.message && (
          <div
            role="alert"
            className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
              state.success
                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {state.message}{" "}
            {state.success && (
              <Link href="/login" className="underline font-semibold ml-1">
                Sign in now &rarr;
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-full bg-[#18181B] py-3 text-sm font-semibold text-white hover:bg-[#B85D3B] disabled:opacity-50 transition-colors"
        >
          {isPending ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#E6DFD3]" />
        <span className="mx-3 text-[11px] uppercase tracking-widest text-zinc-400">
          or
        </span>
        <div className="flex-grow border-t border-[#E6DFD3]" />
      </div>

      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: "/" })}
        disabled={!googleEnabled || isPending}
        title={
          googleEnabled
            ? "Sign up with Google"
            : "Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local to enable Google Sign-Up"
        }
        className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#DFD5C5] bg-white py-2.5 text-sm font-semibold text-zinc-800 hover:bg-[#FAF7F2] disabled:opacity-50 transition-colors"
      >
        <span>Continue with Google</span>
        {!googleEnabled && (
          <span className="text-[11px] font-normal text-zinc-400">
            (Env not set)
          </span>
        )}
      </button>

      <p className="text-center text-xs text-zinc-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#B85D3B] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
