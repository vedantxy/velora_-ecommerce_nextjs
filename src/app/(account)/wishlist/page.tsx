import { requireUserOrRedirect } from "@/lib/auth-helpers";
import {
  getProductsByIds,
  getUserWishlistIds,
} from "@/lib/services/wishlist.service";
import { WishlistClient } from "./WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await requireUserOrRedirect("/wishlist");
  const ids = await getUserWishlistIds(user.id);
  const products = await getProductsByIds(ids);

  return <WishlistClient initialProducts={products} />;
}
