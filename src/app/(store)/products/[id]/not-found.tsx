import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-3xl border border-[#E6DFD3] bg-white p-12 text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
        404 — Product Unavailable
      </p>
      <h1 className="font-editorial text-3xl font-semibold text-zinc-900">
        We couldn&apos;t find this piece
      </h1>
      <p className="text-sm text-zinc-600 max-w-md mx-auto">
        It may have been archived or removed from our active collection.
      </p>
      <Link
        href="/products"
        className="inline-block rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold text-white hover:bg-[#B85D3B]"
      >
        Browse Active Products
      </Link>
    </div>
  );
}
