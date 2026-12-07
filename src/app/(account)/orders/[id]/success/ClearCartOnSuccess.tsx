"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

export function ClearCartOnSuccess() {
  const setItems = useCartStore((s) => s.setItems);

  useEffect(() => {
    setItems([]);
  }, [setItems]);

  return null;
}
