import { Suspense } from "react";
import { getCatalogFacets } from "@/lib/services/product.service";
import { ClientDrawerWrapper } from "@/components/ui/ClientDrawerWrapper";
import { ProductFiltersSidebar } from "@/components/store/ProductFiltersSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const facets = await getCatalogFacets();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[270px_1fr] items-start">
        <ClientDrawerWrapper title="Filters">
          <Suspense
            fallback={
              <div className="h-96 rounded-2xl border border-[#E6DFD3] bg-white animate-pulse" />
            }
          >
            <ProductFiltersSidebar facets={facets} />
          </Suspense>
        </ClientDrawerWrapper>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
