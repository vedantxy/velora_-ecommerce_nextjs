"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center space-y-4">
      <h2 className="text-2xl font-bold text-slate-900">
        Admin Console Error
      </h2>
      <p className="text-sm text-slate-600">
        We encountered an issue loading this admin view.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
      >
        Retry
      </button>
    </div>
  );
}
