export const dynamic = "force-static";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 border-b border-[#E6DFD3] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Concierge Support
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-zinc-900">
          Contact Velora
        </h1>
        <p className="text-sm text-zinc-600">
          Questions about an order, sizing, or return eligibility? Our atelier
          desk responds within 1 business day.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6 space-y-2">
          <h2 className="font-editorial text-xl font-semibold text-zinc-900">
            Customer Concierge
          </h2>
          <p className="text-sm text-zinc-600">concierge@velora.store</p>
          <p className="text-sm text-zinc-600">+91 22 4890 1122</p>
          <p className="text-xs text-zinc-500 pt-2">
            Mon – Sat · 9:30 AM – 7:00 PM IST
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6 space-y-2">
          <h2 className="font-editorial text-xl font-semibold text-zinc-900">
            Flagship Studio
          </h2>
          <p className="text-sm text-zinc-600">
            14 Kala Ghoda Art Precinct, Fort, Mumbai 400001
          </p>
          <p className="text-xs text-zinc-500 pt-2">
            Private appointments available upon request.
          </p>
        </div>
      </div>
    </div>
  );
}
