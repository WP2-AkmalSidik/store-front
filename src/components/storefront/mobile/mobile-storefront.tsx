"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { HookSvg } from "@/components/shared/hook-svg";
import { MobileProductSheet } from "@/components/storefront/mobile/mobile-product-sheet";
import "./mobile-storefront.css";
import type { Product } from "@/types/product";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pad = (n: number) => String(n).padStart(2, "0");

interface MobileStorefrontProps {
  products: Product[];
}

export function MobileStorefront({ products }: MobileStorefrontProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>(
    {},
  );

  const getProductColor = useCallback(
    (product: Product) => {
      const cid = selectedColors[product.id];
      return product.colors.find((c) => c.colorId === cid) ?? product.colors[0];
    },
    [selectedColors],
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const hangerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const swingRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tagRefs = useRef<Array<HTMLDivElement | null>>([]);

  const targetIdxRef = useRef(0);
  const posRef = useRef(0);
  const velRef = useRef(0);
  const swingAngleRef = useRef(0);
  const swingVelRef = useRef(0);
  const stepPxRef = useRef(190);
  const reduceMotionRef = useRef(false);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startIdx: number;
    lastX: number;
    lastTime: number;
    vxPxPerMs: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startIdx: 0,
    lastX: 0,
    lastTime: 0,
    vxPxPerMs: 0,
    moved: false,
  });

  const goTo = useCallback(
    (idx: number) => {
      const clamped = clamp(idx, 0, Math.max(0, products.length - 1));
      targetIdxRef.current = clamped;
      setActiveIdx(clamped);
    },
    [products.length],
  );

  // Physics loop for smooth 60fps mobile rail coverflow & garment swing
  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const updateStep = () => {
      const w = stageRef.current?.clientWidth ?? 390;
      stepPxRef.current = clamp(w * 0.48, 155, 240);
    };
    updateStep();
    window.addEventListener("resize", updateStep);

    let rafId = 0;
    let prev = performance.now();

    const frame = (now: number) => {
      const dtSteps = Math.min(4, Math.round((now - prev) / 16.67) || 1);
      prev = now;

      const drag = dragRef.current;
      const stepPx = stepPxRef.current;

      for (let s = 0; s < dtSteps; s++) {
        const prevPos = posRef.current;
        if (!drag.active) {
          if (reduceMotionRef.current) {
            posRef.current = targetIdxRef.current;
            velRef.current = 0;
          } else {
            velRef.current =
              (velRef.current + (targetIdxRef.current - posRef.current) * 0.14) *
              0.72;
            posRef.current += velRef.current;
          }
        }

        const posDelta = posRef.current - prevPos;
        if (reduceMotionRef.current) {
          swingAngleRef.current = 0;
        } else {
          swingVelRef.current =
            (swingVelRef.current -
              posDelta * 14 -
              swingAngleRef.current * 0.08) *
            0.86;
          swingAngleRef.current = clamp(
            swingAngleRef.current + swingVelRef.current,
            -6,
            6,
          );
        }
      }

      const currentPos = posRef.current;
      const swingDeg = swingAngleRef.current;

      products.forEach((_, i) => {
        const hanger = hangerRefs.current[i];
        const swing = swingRefs.current[i];
        const tag = tagRefs.current[i];
        if (!hanger || !swing) return;

        const dist = i - currentPos;
        const absDist = Math.abs(dist);

        if (absDist > 2.4) {
          hanger.style.opacity = "0";
          hanger.style.pointerEvents = "none";
          return;
        }

        const tx = dist * stepPx;
        const scale = lerp(1, 0.72, clamp(absDist, 0, 1));
        const opacity = lerp(1, 0.76, clamp(absDist, 0, 1));
        const z = Math.round(100 - absDist * 15);

        hanger.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`;
        hanger.style.opacity = opacity.toFixed(3);
        hanger.style.zIndex = String(z);
        hanger.style.pointerEvents = absDist <= 1.35 ? "auto" : "none";

        const itemSwing = swingDeg * clamp(1 - absDist * 0.35, 0.25, 1);
        swing.style.transform = `rotate(${itemSwing.toFixed(3)}deg)`;

        if (tag) {
          const tagOpacity = clamp(1 - absDist * 2.4, 0, 1);
          tag.style.opacity = tagOpacity.toFixed(3);
        }
      });

      rafId = requestAnimationFrame(frame);
    };

    frame(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateStep);
    };
  }, [products]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (openIdx !== null) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const now = performance.now();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startIdx: posRef.current,
      lastX: e.clientX,
      lastTime: now,
      vxPxPerMs: 0,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 7) {
      drag.moved = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }

    if (!drag.moved) return;

    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    drag.vxPxPerMs = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    const rawPos = drag.startIdx - dx / stepPxRef.current;
    const maxIdx = Math.max(0, products.length - 1);
    if (rawPos < 0) {
      posRef.current = rawPos * 0.28;
    } else if (rawPos > maxIdx) {
      posRef.current = maxIdx + (rawPos - maxIdx) * 0.28;
    } else {
      posRef.current = rawPos;
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    drag.active = false;
    drag.pointerId = null;

    if (drag.moved) {
      const velocityBoost = clamp(drag.vxPxPerMs * 1.15, -0.75, 0.75);
      const nextIdx = clamp(
        Math.round(posRef.current - velocityBoost),
        0,
        Math.max(0, products.length - 1),
      );
      goTo(nextIdx);
    }
  };

  const handleHangerClick = (index: number) => {
    if (dragRef.current.moved) return;
    if (index === activeIdx) {
      setOpenIdx(index);
    } else {
      goTo(index);
    }
  };

  const activeProduct = products[activeIdx] ?? products[0];
  const activeProductColor = activeProduct
    ? getProductColor(activeProduct)
    : null;
  const openProduct = openIdx !== null ? products[openIdx] ?? null : null;

  return (
    <section className="mlg-m-root" aria-label="Mobile wardrobe rail">
      <div
        ref={stageRef}
        className="mlg-m-rail-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div className="mlg-m-rail-bar" aria-hidden="true" />

        <div className="mlg-m-rail-items">
          {products.map((product, index) => {
            const pColor = getProductColor(product);
            return (
              <button
                key={product.id}
                ref={(el) => {
                  hangerRefs.current[index] = el;
                }}
                type="button"
                className="mlg-m-hanger"
                aria-label={
                  index === activeIdx
                    ? `Inspect ${product.name}, $${product.price}`
                    : `Center ${product.name}`
                }
                aria-current={index === activeIdx ? "true" : undefined}
                onClick={() => handleHangerClick(index)}
              >
                <div
                  ref={(el) => {
                    swingRefs.current[index] = el;
                  }}
                  className="mlg-m-hanger-swing"
                >
                  <div className="mlg-m-hanger-hook" aria-hidden="true">
                    <HookSvg width={34} height={42} />
                  </div>

                  <div className="mlg-m-garment-box">
                    <Image
                      className="mlg-m-garment-img"
                      src={pColor.images.front.url}
                      alt={`${product.name} in ${pColor.colorName}`}
                      width={pColor.images.front.width}
                      height={pColor.images.front.height}
                      sizes="260px"
                      priority={index < 3}
                    />
                  </div>

                  <div
                    ref={(el) => {
                      tagRefs.current[index] = el;
                    }}
                    className="mlg-m-tag-wrap"
                    aria-hidden="true"
                  >
                    <div className="mlg-m-tag-card">
                      <i className="mlg-m-tag-eyelet" />
                      <span className="mlg-m-tag-no">
                        No. {pad(product.indexNumber)}
                      </span>
                      <span className="mlg-m-tag-price">
                        <sup>$</sup>
                        {product.price}
                      </span>
                      <span className="mlg-m-tag-meta">
                        {pColor.colorName}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeProduct && activeProductColor && (
        <div className="mlg-m-caption-area">
          <div className="mlg-m-caption-meta">
            <span>
              No. {pad(activeProduct.indexNumber)} / {pad(products.length)}
            </span>
            <span>·</span>
            <span
              className="mlg-m-caption-dot"
              style={{ backgroundColor: activeProductColor.swatchHex }}
            />
            <span>{activeProductColor.colorName}</span>
          </div>

          <h1 className="mlg-m-caption-title">{activeProduct.name}</h1>
          <p className="mlg-m-caption-price">${activeProduct.price}</p>

          {activeProduct.colors.length > 1 && (
            <div
              className="mlg-m-caption-swatches"
              role="radiogroup"
              aria-label="Choose color"
            >
              {activeProduct.colors.map((c) => {
                const isOn = c.colorId === activeProductColor.colorId;
                return (
                  <button
                    key={c.colorId}
                    type="button"
                    role="radio"
                    aria-checked={isOn}
                    aria-label={`Select ${c.colorName}`}
                    onClick={() =>
                      setSelectedColors((prev) => ({
                        ...prev,
                        [activeProduct.id]: c.colorId,
                      }))
                    }
                    className={`mlg-m-caption-swatch-btn ${isOn ? "mlg-m-caption-swatch-btn-on" : ""}`}
                    style={{ backgroundColor: c.swatchHex }}
                  />
                );
              })}
            </div>
          )}

          <div className="mlg-m-rail-controls">
            <button
              type="button"
              className="mlg-m-nav-btn"
              aria-label="Previous piece"
              disabled={activeIdx === 0}
              onClick={() => goTo(activeIdx - 1)}
            >
              &larr;
            </button>

            <button
              type="button"
              className="mlg-m-inspect-btn"
              onClick={() => setOpenIdx(activeIdx)}
            >
              View Details
            </button>

            <button
              type="button"
              className="mlg-m-nav-btn"
              aria-label="Next piece"
              disabled={activeIdx === products.length - 1}
              onClick={() => goTo(activeIdx + 1)}
            >
              &rarr;
            </button>
          </div>

          <div className="mlg-m-dots" role="tablist" aria-label="Select piece">
            {products.map((product, index) => (
              <button
                key={product.id}
                type="button"
                role="tab"
                aria-selected={index === activeIdx}
                aria-label={`Select ${product.name}`}
                className={`mlg-m-dot ${index === activeIdx ? "mlg-m-dot-on" : ""}`}
                onClick={() => goTo(index)}
              />
            ))}
          </div>

          <p className="mlg-m-rail-hint">
            Swipe rail to browse · Tap center piece for details
          </p>
        </div>
      )}

      {openProduct && openIdx !== null && (
        <MobileProductSheet
          product={openProduct}
          activeIndex={openIdx}
          totalCount={products.length}
          selectedColorId={selectedColors[openProduct.id]}
          onColorChange={(colorId) =>
            setSelectedColors((prev) => ({
              ...prev,
              [openProduct.id]: colorId,
            }))
          }
          onClose={() => setOpenIdx(null)}
          onPrev={() => {
            const next = (openIdx - 1 + products.length) % products.length;
            setOpenIdx(next);
            goTo(next);
          }}
          onNext={() => {
            const next = (openIdx + 1) % products.length;
            setOpenIdx(next);
            goTo(next);
          }}
        />
      )}
    </section>
  );
}
