import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-3xl border border-[#E6DFD3] bg-white p-12 text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
        404 — Order Not Found
      </p>
      <h1 className="font-editorial text-3xl font-semibold text-zinc-900">
        We couldn&apos;t locate this order
      </h1>
      <p className="text-sm text-zinc-600 max-w-md mx-auto">
        The order either does not exist or belongs to another customer account.
      </p>
      <Link
        href="/orders"
        className="inline-block rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold text-white hover:bg-[#B85D3B]"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
