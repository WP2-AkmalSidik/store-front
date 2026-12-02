"use client";

import { useCallback, useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import type { Product, ProductColorOption, SizeCode } from "@/types/product";

export type GarmentView = "front" | "back";

interface UseProductSelectionOptions {
  colorId?: string;
  onColorChange?: (colorId: string) => void;
}

export function useProductSelection(
  product: Product | null,
  options: UseProductSelectionOptions = {},
) {
  const addItem = useCartStore((s) => s.addItem);

  const [prevProductId, setPrevProductId] = useState<string | null>(
    product?.id ?? null,
  );
  const [internalColorId, setInternalColorId] = useState<string | null>(
    product?.colors[0]?.colorId ?? null,
  );
  const [selectedSize, setSelectedSize] = useState<SizeCode | null>(null);
  const [view, setView] = useState<GarmentView>("front");
  const [addFeedback, setAddFeedback] = useState<string>("Add to bag");

  const currentId = product?.id ?? null;
  if (currentId !== prevProductId) {
    setPrevProductId(currentId);
    setInternalColorId(product?.colors[0]?.colorId ?? null);
    setSelectedSize(null);
    setView("front");
    setAddFeedback("Add to bag");
  }

  const effectiveColorId = options.colorId ?? internalColorId;
  const activeColor: ProductColorOption | null =
    product?.colors.find((c) => c.colorId === effectiveColorId) ??
    product?.colors[0] ??
    null;

  const selectColor = useCallback(
    (nextColorId: string) => {
      if (!product) return;
      const nextColor = product.colors.find((c) => c.colorId === nextColorId);
      if (!nextColor) return;

      if (options.onColorChange) {
        options.onColorChange(nextColorId);
      } else {
        setInternalColorId(nextColorId);
      }

      if (selectedSize) {
        const stillAvailable = nextColor.variants.some(
          (v) => v.size === selectedSize && v.isAvailable,
        );
        if (!stillAvailable) {
          setSelectedSize(null);
        }
      }
      setAddFeedback("Add to bag");
    },
    [options, product, selectedSize],
  );

  const selectSize = useCallback((size: SizeCode) => {
    setSelectedSize(size);
    setAddFeedback("Add to bag");
  }, []);

  const addToBag = useCallback((): {
    ok: boolean;
    reason?: "no_product" | "pick_size" | "out_of_stock";
  } => {
    if (!product || !activeColor) return { ok: false, reason: "no_product" };

    if (!selectedSize) {
      setAddFeedback("Pick a size first");
      return { ok: false, reason: "pick_size" };
    }

    const variant = activeColor.variants.find((v) => v.size === selectedSize);
    if (!variant || !variant.isAvailable) {
      setAddFeedback("Out of stock");
      return { ok: false, reason: "out_of_stock" };
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      sku: variant.sku,
      name: product.name,
      colorName: activeColor.colorName,
      size: variant.size,
      unitPrice: variant.priceOverride ?? product.price,
      imageUrl: activeColor.images.front.url,
    });

    setAddFeedback(`Added: ${activeColor.colorName} · ${variant.size}`);
    return { ok: true };
  }, [activeColor, addItem, product, selectedSize]);

  return {
    activeColor,
    selectColor,
    selectedSize,
    selectSize,
    view,
    setView,
    addFeedback,
    addToBag,
  };
}
