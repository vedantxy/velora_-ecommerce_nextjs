"use client";

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center space-y-4">
      <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
        Unable to load catalog
      </h2>
      <p className="text-sm text-zinc-600 max-w-md mx-auto">
        We encountered a temporary issue loading products. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B85D3B]"
      >
        Try Again
      </button>
    </div>
  );
}
