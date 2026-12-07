import { requireAdmin } from "@/lib/auth-helpers";
import { createProductAction } from "@/actions/product.actions";
import { AdminProductFormClient } from "@/components/admin/AdminProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  await requireAdmin();

  return (
    <AdminProductFormClient mode="create" submitAction={createProductAction} />
  );
}
