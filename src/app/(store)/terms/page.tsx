export const dynamic = "force-static";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-2 border-b border-[#E6DFD3] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Policies
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-zinc-900">
          Terms of Service &amp; Return Policy
        </h1>
      </div>

      <div className="space-y-6 text-sm text-zinc-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            1. Cash on Delivery Orders
          </h2>
          <p>
            All orders placed on Velora are fulfilled using Cash on Delivery
            (COD). Totals are calculated authoritatively on the server at the
            time of checkout, including complimentary shipping for orders of
            ₹2,000 or more (₹99 flat fee below ₹2,000).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            2. Order Cancellation
          </h2>
          <p>
            Customers may cancel an order with a short reason while its status
            is <strong>Pending</strong> or <strong>Confirmed</strong>. Once an
            order is marked <strong>Shipped</strong>, it can no longer be
            cancelled online.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            3. 7-Day Return Window
          </h2>
          <p>
            Customers may request a return within <strong>7 days</strong> of the
            delivery timestamp. Once approved by an administrator, inventory is
            restored and the refund is logged in our ledger.
          </p>
        </section>
      </div>
    </div>
  );
}
