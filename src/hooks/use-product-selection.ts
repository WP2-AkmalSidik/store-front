"use client";

import { useCallback, useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import type { Product, SizeCode } from "@/types/product";

export type GarmentView = "front" | "back";

export function useProductSelection(product: Product | null) {
  const addItem = useCartStore((s) => s.addItem);

  const [prevProductId, setPrevProductId] = useState<string | null>(
    product?.id ?? null,
  );
  const [selectedSize, setSelectedSize] = useState<SizeCode | null>(null);
  const [view, setView] = useState<GarmentView>("front");
  const [addFeedback, setAddFeedback] = useState<string>("Add to bag");

  const currentId = product?.id ?? null;
  if (currentId !== prevProductId) {
    setPrevProductId(currentId);
    setSelectedSize(null);
    setView("front");
    setAddFeedback("Add to bag");
  }

  const selectSize = useCallback((size: SizeCode) => {
    setSelectedSize(size);
    setAddFeedback("Add to bag");
  }, []);

  const addToBag = useCallback((): { ok: boolean; reason?: "no_product" | "pick_size" | "out_of_stock" } => {
    if (!product) return { ok: false, reason: "no_product" };

    if (!selectedSize) {
      setAddFeedback("Pick a size first");
      return { ok: false, reason: "pick_size" };
    }

    const variant = product.variants.find((v) => v.size === selectedSize);
    if (!variant || !variant.isAvailable) {
      setAddFeedback("Out of stock");
      return { ok: false, reason: "out_of_stock" };
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      sku: variant.sku,
      name: product.name,
      colorName: product.colorName,
      size: variant.size,
      unitPrice: variant.priceOverride ?? product.price,
      imageUrl: product.images.front.url,
    });

    setAddFeedback(`Added: size ${variant.size}`);
    return { ok: true };
  }, [addItem, product, selectedSize]);

  return {
    selectedSize,
    selectSize,
    view,
    setView,
    addFeedback,
    addToBag,
  };
}
