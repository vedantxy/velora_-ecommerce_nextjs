import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getProductById } from "@/lib/services/product.service";
import { updateProductAction } from "@/actions/product.actions";
import { AdminProductFormClient } from "@/components/admin/AdminProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const product = await getProductById(id, true);

  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, id);

  return (
    <AdminProductFormClient
      mode="edit"
      initialProduct={product}
      submitAction={boundUpdateAction}
    />
  );
}
