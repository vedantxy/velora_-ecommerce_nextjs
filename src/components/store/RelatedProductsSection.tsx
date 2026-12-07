import { getRelatedProducts } from "@/lib/services/product.service";
import { ProductCard } from "./ProductCard";

interface RelatedProductsSectionProps {
  productId: string;
  category: string;
}

export async function RelatedProductsSection({
  productId,
  category,
}: RelatedProductsSectionProps) {
  const related = await getRelatedProducts(productId, category, 4);

  if (related.length === 0) {
    return null;
  }

  return (
    <section className="space-y-5" aria-labelledby="related-heading">
      <h2 id="related-heading" className="font-editorial text-2xl font-semibold text-zinc-900">
        Curated Companions
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}
