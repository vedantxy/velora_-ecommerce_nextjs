import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4">
      <div className="max-w-md w-full rounded-3xl border border-[#E6DFD3] bg-white p-10 text-center space-y-4 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          404 — Page Not Found
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900">
          This page doesn&apos;t exist
        </h1>
        <p className="text-sm text-zinc-600">
          The page you requested may have moved or is no longer available.
        </p>
        <Link
          href="/"
          className="inline-block rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold text-white hover:bg-[#B85D3B] transition-colors"
        >
          Return to Velora Storefront
        </Link>
      </div>
    </div>
  );
}
