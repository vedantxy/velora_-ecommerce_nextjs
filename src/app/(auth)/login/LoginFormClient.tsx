"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { loginSchema } from "@/lib/validations/auth";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartAfterLoginAction } from "@/actions/cart.actions";

export function LoginFormClient({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const localItems = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const setSyncedUserId = useCartStore((s) => s.setSyncedUserId);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "_form");
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
      });

      if (!res || res.error) {
        setFormError("Invalid email or password. Please check your credentials.");
        setIsSubmitting(false);
        return;
      }

      // Immediately merge local guest cart with database cart before redirecting
      const syncRes = await syncCartAfterLoginAction(
        localItems.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        }))
      );
      if (syncRes.success && syncRes.data) {
        setItems(syncRes.data.items);
        setSyncedUserId(syncRes.data.userId);
      }

      window.dispatchEvent(new Event("velora-auth-changed"));
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setFormError(null);
    await signIn("google", { callbackUrl });
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#E6DFD3] bg-white p-8 shadow-sm space-y-6">
      <div className="text-center space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Welcome Back
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900">
          Sign in to Velora
        </h1>
        <p className="text-xs text-zinc-500">
          Access your orders, synced bag, and saved wishlist.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
          />
          {fieldErrors.email && (
            <p id="login-email-error" role="alert" className="mt-1 text-xs text-rose-600">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
          >
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
            placeholder="••••••••"
            className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
          />
          {fieldErrors.password && (
            <p id="login-password-error" role="alert" className="mt-1 text-xs text-rose-600">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-[#18181B] py-3 text-sm font-semibold text-white hover:bg-[#B85D3B] disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? "Signing in..." : "Sign In"}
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
        onClick={handleGoogleSignIn}
        disabled={!googleEnabled || isSubmitting}
        title={
          googleEnabled
            ? "Continue with Google"
            : "Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local to enable Google Sign-In"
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

      <div className="rounded-xl bg-[#FAF7F2] border border-[#E6DFD3] p-3 text-xs text-zinc-600 space-y-1">
        <p className="font-semibold text-zinc-800">Demo Customer Account:</p>
        <p>
          Email: <code className="font-mono">user@velora.store</code> · Pass:{" "}
          <code className="font-mono">User@123</code>
        </p>
      </div>

      <p className="text-center text-xs text-zinc-600">
        New to Velora?{" "}
        <Link
          href={`/register${
            callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
          }`}
          className="font-semibold text-[#B85D3B] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
