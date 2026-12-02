"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { HookSvg } from "@/components/shared/hook-svg";
import { useProductSelection } from "@/hooks/use-product-selection";
import type { Product } from "@/types/product";

const pad = (n: number) => String(n).padStart(2, "0");

interface MobileProductSheetProps {
  product: Product;
  activeIndex: number;
  totalCount: number;
  selectedColorId?: string;
  onColorChange?: (colorId: string) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function MobileProductSheet({
  product,
  activeIndex,
  totalCount,
  selectedColorId,
  onColorChange,
  onClose,
  onPrev,
  onNext,
}: MobileProductSheetProps) {
  const {
    activeColor,
    selectColor,
    selectedSize,
    selectSize,
    view,
    setView,
    addFeedback,
    addToBag,
  } = useProductSelection(product, {
    colorId: selectedColorId,
    onColorChange,
  });

  const [phase, setPhase] = useState<"entering" | "open" | "closing">(
    "entering",
  );
  const [dragging, setDragging] = useState(false);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const isClosingRef = useRef(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const dragYRef = useRef<{
    startY: number;
    currentDy: number;
    lastY: number;
    lastTime: number;
    vy: number;
  } | null>(null);
  const closingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setDragging(false);
    if (sheetRef.current) sheetRef.current.style.transform = "";
    if (backdropRef.current) backdropRef.current.style.opacity = "";
    setPhase("closing");
    closingTimerRef.current = setTimeout(() => {
      onCloseRef.current();
    }, 310);
  }, []);

  // Enter transition, body scroll lock, Escape listener, and unmount cleanup
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!isClosingRef.current) {
          setPhase("open");
          closeBtnRef.current?.focus({ preventScroll: true });
        }
      });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      if (closingTimerRef.current) clearTimeout(closingTimerRef.current);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [triggerClose]);

  const handleAddClick = () => {
    const res = addToBag();
    if (!res.ok && res.reason === "pick_size") {
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      sizesRef.current?.animate(
        [
          { transform: "none" },
          { transform: "translateX(-6px)" },
          { transform: "translateX(6px)" },
          { transform: "none" },
        ],
        { duration: 300, easing: "ease-in-out" },
      );
    }
  };

  const handleSheetPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isClosingRef.current || phase !== "open") return;
    if ((e.target as HTMLElement).closest("button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
    dragYRef.current = {
      startY: e.clientY,
      currentDy: 0,
      lastY: e.clientY,
      lastTime: performance.now(),
      vy: 0,
    };
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragYRef.current;
    if (!drag || !sheetRef.current || !backdropRef.current) return;

    const dy = Math.max(0, e.clientY - drag.startY);
    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    drag.vy = (e.clientY - drag.lastY) / dt;
    drag.lastY = e.clientY;
    drag.lastTime = now;
    drag.currentDy = dy;

    sheetRef.current.style.transform = `translateY(${dy}px)`;
    const progress = Math.min(1, dy / 360);
    backdropRef.current.style.opacity = String(1 - progress * 0.75);
  };

  const handleSheetPointerUp = () => {
    const drag = dragYRef.current;
    dragYRef.current = null;
    setDragging(false);
    if (!drag) return;

    if (drag.currentDy > 85 || drag.vy > 0.55) {
      triggerClose();
    } else {
      if (sheetRef.current) sheetRef.current.style.transform = "";
      if (backdropRef.current) backdropRef.current.style.opacity = "";
    }
  };

  const stateClass =
    phase === "open"
      ? "mlg-m-open"
      : phase === "closing"
        ? "mlg-m-closing"
        : "";

  return (
    <div
      ref={backdropRef}
      className={`mlg-m-backdrop ${stateClass} ${dragging ? "mlg-m-dragging" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mlg-m-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) triggerClose();
      }}
    >
      <div ref={sheetRef} className="mlg-m-sheet">
        <div
          className="mlg-m-sheet-top"
          onPointerDown={handleSheetPointerDown}
          onPointerMove={handleSheetPointerMove}
          onPointerUp={handleSheetPointerUp}
          onPointerCancel={handleSheetPointerUp}
        >
          <span className="mlg-m-handle" aria-hidden="true" />

          <div className="mlg-m-pager">
            <button type="button" aria-label="Previous piece" onClick={onPrev}>
              &larr;
            </button>
            <span>
              {pad(activeIndex + 1)} / {pad(totalCount)}
            </span>
            <button type="button" aria-label="Next piece" onClick={onNext}>
              &rarr;
            </button>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="mlg-m-close"
            aria-label="Close product details"
            onClick={triggerClose}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="mlg-m-sheet-scroll">
          <div
            className="mlg-m-stage"
            onTouchStart={(e) => {
              swipeStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const endX = e.changedTouches[0]?.clientX;
              if (swipeStartXRef.current !== null && endX !== undefined) {
                const delta = endX - swipeStartXRef.current;
                if (Math.abs(delta) > 36) {
                  setView(view === "front" ? "back" : "front");
                }
              }
              swipeStartXRef.current = null;
            }}
          >
            <span className="mlg-m-watermark" aria-hidden="true">
              {pad(product.indexNumber)}
            </span>
            <div className="mlg-m-wire" aria-hidden="true" />
            <div className="mlg-m-hook-pos" aria-hidden="true">
              <HookSvg width={28} height={35} />
            </div>

            <div
              className={`mlg-m-flip ${view === "back" ? "mlg-m-flip-back" : ""}`}
            >
              <div className="mlg-m-flip-face">
                <Image
                  src={activeColor?.images.front.url ?? product.images.front.url}
                  alt={`${product.name} in ${activeColor?.colorName ?? product.colorName}`}
                  width={activeColor?.images.front.width ?? product.images.front.width}
                  height={activeColor?.images.front.height ?? product.images.front.height}
                  sizes="220px"
                  priority
                />
              </div>
              <div className="mlg-m-flip-face mlg-m-flip-face-back">
                <Image
                  src={activeColor?.images.back.url ?? product.images.back.url}
                  alt={`${product.name} back view`}
                  width={activeColor?.images.back.width ?? product.images.back.width}
                  height={activeColor?.images.back.height ?? product.images.back.height}
                  sizes="220px"
                />
              </div>
            </div>

            <span className="mlg-m-swipe-hint">
              Swipe garment to flip · {view === "front" ? "Front" : "Back"}
            </span>
          </div>

          <div className="mlg-m-info">
            <div className="mlg-m-info-head">
              <span>
                No. <b>{pad(product.indexNumber)}</b> / {pad(totalCount)}
              </span>
              <span>
                {(activeColor?.variants ?? product.variants).filter((v) => v.isAvailable).length}/
                {(activeColor?.variants ?? product.variants).length} sizes available
              </span>
            </div>

            <h2 id="mlg-m-sheet-title" className="mlg-m-info-title">
              {product.name}
            </h2>
            <p className="mlg-m-info-desc">{product.description}</p>

            <div className="mlg-m-controls-row">
              <div className="mlg-m-seg" data-v={view} role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "front"}
                  className={`mlg-m-seg-btn ${view === "front" ? "mlg-m-seg-btn-on" : ""}`}
                  onClick={() => setView("front")}
                >
                  Front
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "back"}
                  className={`mlg-m-seg-btn ${view === "back" ? "mlg-m-seg-btn-on" : ""}`}
                  onClick={() => setView("back")}
                >
                  Back
                </button>
              </div>

              <div className="mlg-m-swatch">
                {product.colors.length > 1 ? (
                  <>
                    <div
                      className="mlg-m-swatches"
                      role="radiogroup"
                      aria-label="Choose a color"
                    >
                      {product.colors.map((color) => {
                        const isSelected =
                          color.colorId === activeColor?.colorId;
                        return (
                          <button
                            key={color.colorId}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            aria-label={color.colorName}
                            onClick={() => selectColor(color.colorId)}
                            className={`mlg-m-swatch-btn ${isSelected ? "mlg-m-swatch-btn-on" : ""}`}
                            style={{ backgroundColor: color.swatchHex }}
                          />
                        );
                      })}
                    </div>
                    <span>{activeColor?.colorName}</span>
                  </>
                ) : (
                  <>
                    <i style={{ background: activeColor?.swatchHex ?? product.swatchHex }} />
                    <span>{activeColor?.colorName ?? product.colorName}</span>
                  </>
                )}
              </div>
            </div>

            <p className="mlg-m-label">Choose a size</p>
            <div className="mlg-m-sizes" ref={sizesRef}>
              {(activeColor?.variants ?? product.variants).map((variant) => (
                <button
                  key={variant.sku}
                  type="button"
                  disabled={!variant.isAvailable}
                  aria-label={
                    variant.isAvailable
                      ? variant.size
                      : `${variant.size}, sold out`
                  }
                  className={`mlg-m-size ${selectedSize === variant.size ? "mlg-m-size-on" : ""}`}
                  onClick={() => selectSize(variant.size)}
                >
                  {variant.size}
                </button>
              ))}
            </div>

            <dl className="mlg-m-specs">
              <div>
                <dt>Fabric</dt>
                <dd>{product.specs.fabric}</dd>
              </div>
              <div>
                <dt>Fit</dt>
                <dd>{product.specs.fit}</dd>
              </div>
              <div>
                <dt>Care</dt>
                <dd>{product.specs.care}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mlg-m-sticky-cta">
          <button
            type="button"
            className="mlg-m-add"
            onClick={handleAddClick}
          >
            <span>{addFeedback}</span>
            <span className="mlg-m-add-end">
              <span>${product.price}</span>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M5 12h13M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
