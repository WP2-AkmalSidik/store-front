"use client";
/* eslint-disable @next/next/no-img-element -- Raw <img> elements are required for direct 3D CSS transforms and WAAPI flight measurements. */

import { useCallback, useEffect, useRef, useState } from "react";
import { HookSvg } from "@/components/shared/hook-svg";
import "./desktop-rail.css";
import { useProductSelection } from "@/hooks/use-product-selection";
import type { Product } from "@/types/product";

const K = 0.72;
const GAP = 40;
const STAGE_W = 1200;
const STAGE_H = 500;
const HOVER_DELAY = 90;
const EASE = "cubic-bezier(.22,.9,.24,1)";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
const pad = (n: number) => String(n).padStart(2, "0");

interface RailDomRefs {
  el: HTMLButtonElement | null;
  swing: HTMLDivElement | null;
  hook: HTMLDivElement | null;
  side: HTMLImageElement | null;
  front: HTMLImageElement | null;
  tag: HTMLDivElement | null;
  str: SVGPathElement | null;
}

interface RailPhysicsItem {
  sideW: number;
  frontW: number;
  slot: number;
  p: number;
  pv: number;
  x: number;
  xv: number;
  tx: number;
  a: number;
  av: number;
  ta: number;
  tav: number;
  last: string;
}

function flight(
  el: HTMLElement,
  railRect: DOMRect,
  viewRect: DOMRect,
  toRail: boolean,
  duration: number,
) {
  const s = railRect.width / viewRect.width;
  const dx =
    railRect.left + railRect.width / 2 - (viewRect.left + viewRect.width / 2);
  const dy = railRect.top - viewRect.top;
  const onRail = { transform: `translate(${dx}px,${dy}px) scale(${s})` };
  const inView = { transform: "none" };
  return el.animate(toRail ? [inView, onRail] : [onRail, inView], {
    duration,
    easing: EASE,
    fill: toRail ? "forwards" : "none",
  });
}

interface DesktopRailStorefrontProps {
  products: Product[];
}

export function DesktopRailStorefront({
  products,
}: DesktopRailStorefrontProps) {
  const [activeIdx, setActiveIdx] = useState(-1);
  const [captionIdx, setCaptionIdx] = useState(0);
  const [captionSwap, setCaptionSwap] = useState(false);

  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [takenIdx, setTakenIdx] = useState<number | null>(null);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const dHangRef = useRef<HTMLDivElement>(null);
  const dFrontRef = useRef<HTMLImageElement>(null);
  const dBackRef = useRef<HTMLImageElement>(null);
  const dHookRef = useRef<HTMLDivElement>(null);
  const wireRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const domRefs = useRef<RailDomRefs[]>([]);
  const physicsRef = useRef<RailPhysicsItem[]>([]);
  const activeRef = useRef(-1);
  const openRef = useRef<number | null>(null);
  const shownRef = useRef(false);
  const switchingRef = useRef(false);
  const runningRef = useRef(true);
  const scaleRef = useRef(1);
  const reduceMotionRef = useRef(false);
  const lastPointerXRef = useRef<number | null>(null);
  const pendingRef = useRef(-1);
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const captionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [hookSize, setHookSize] = useState({ w: 40, h: 50, left: -20, top: -47 });
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});
  const selectedColorsRef = useRef<Record<string, string>>({});

  const getProductColor = useCallback(
    (product: Product) => {
      const cid = selectedColors[product.id];
      return product.colors.find((c) => c.colorId === cid) ?? product.colors[0];
    },
    [selectedColors],
  );

  const sizeDetail = useCallback(
    (idx: number, overrideColorId?: string) => {
      const p = products[idx];
      if (!p || !dFrontRef.current || !dBackRef.current || !wireRef.current) return;
      const cid = overrideColorId ?? selectedColorsRef.current[p.id];
      const activeC = p.colors.find((c) => c.colorId === cid) ?? p.colors[0];
      const fw = activeC.images.front.width;
      const fh = activeC.images.front.height;
      const H = Math.round(
        Math.min(window.innerHeight * (window.innerWidth <= 860 ? 0.5 : 0.62), 620),
      );
      const r = H / (fh * K);
      const frontW = (fw / fh) * H;
      const backEl = dBackRef.current;
      const backW = backEl.naturalWidth
        ? (backEl.naturalWidth / backEl.naturalHeight) * H
        : frontW;

      dFrontRef.current.style.cssText = `height:${H}px;width:${frontW}px;left:${-frontW / 2}px`;
      backEl.style.cssText = `height:${H}px;width:${backW}px;left:${-backW / 2}px`;
      setHookSize({
        w: 40 * r,
        h: 50 * r,
        left: -20 * r,
        top: -47 * r,
      });
      wireRef.current.style.top = `calc(${-46 * r}px - 100vh)`;
    },
    [products],
  );

  const openProduct = openIdx !== null ? products[openIdx] ?? null : null;
  const {
    activeColor,
    selectColor,
    selectedSize,
    selectSize,
    view,
    setView,
    addFeedback,
    addToBag,
  } = useProductSelection(openProduct, {
    colorId: openProduct ? selectedColors[openProduct.id] : undefined,
    onColorChange: (nextColorId) => {
      if (!openProduct || openIdx === null) return;
      selectedColorsRef.current = {
        ...selectedColorsRef.current,
        [openProduct.id]: nextColorId,
      };
      setSelectedColors((prev) => ({ ...prev, [openProduct.id]: nextColorId }));
      const nextColor = openProduct.colors.find((c) => c.colorId === nextColorId);
      const phys = physicsRef.current[openIdx];
      if (nextColor && phys) {
        phys.sideW = nextColor.images.side.bodyWidth * K;
        phys.frontW = nextColor.images.front.bodyWidth * K;
        phys.last = "";
      }
      requestAnimationFrame(() => sizeDetail(openIdx, nextColorId));
    },
  });

  const handleRailColorSelect = (productIdx: number, colorId: string) => {
    const product = products[productIdx];
    if (!product) return;
    selectedColorsRef.current = {
      ...selectedColorsRef.current,
      [product.id]: colorId,
    };
    setSelectedColors((prev) => ({ ...prev, [product.id]: colorId }));
    const nextColor = product.colors.find((c) => c.colorId === colorId);
    const phys = physicsRef.current[productIdx];
    if (nextColor && phys) {
      phys.sideW = nextColor.images.side.bodyWidth * K;
      phys.frontW = nextColor.images.front.bodyWidth * K;
      phys.last = "";
    }
  };

  const setActive = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= products.length) return;
      if (idx === activeRef.current) return;
      activeRef.current = idx;
      setActiveIdx(idx);
      setCaptionSwap(true);
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
      captionTimerRef.current = setTimeout(() => {
        setCaptionIdx(idx);
        setCaptionSwap(false);
      }, 180);
    },
    [products.length],
  );

  const layoutTargets = useCallback(() => {
    const items = physicsRef.current;
    const widths = items.map(
      (it) => lerp(it.sideW, it.frontW, clamp(it.p, 0, 1)) + GAP,
    );
    let x = (STAGE_W - widths.reduce((s, w) => s + w, 0)) / 2;
    items.forEach((it, i) => {
      it.slot = widths[i];
      it.tx = x + widths[i] / 2;
      x += widths[i];
    });
  }, []);

  const renderItem = useCallback((it: RailPhysicsItem, idx: number) => {
    const dom = domRefs.current[idx];
    if (
      !dom?.el ||
      !dom.swing ||
      !dom.side ||
      !dom.front ||
      !dom.hook ||
      !dom.tag ||
      !dom.str
    ) {
      return;
    }

    const e = clamp(it.p, 0, 1.05);
    const t = clamp(e, 0, 1);
    const reduce = reduceMotionRef.current;
    const ang = reduce ? 0 : it.a;

    const key = `${it.x.toFixed(2)}|${e.toFixed(4)}|${ang.toFixed(3)}|${it.ta.toFixed(3)}`;
    if (key === it.last) return;
    it.last = key;

    const w = lerp(it.sideW, it.frontW, t);
    dom.el.style.width = `${w}px`;
    dom.el.style.transform = `translate3d(${it.x - w / 2}px,0,0)`;
    dom.swing.style.transform = `rotate(${ang}deg)`;

    const fade = smooth(0.18, 0.72, e);
    dom.side.style.transform = `rotateY(${e * 75}deg)`;
    dom.side.style.opacity = String(1 - fade);
    dom.front.style.transform = `rotateY(${(1 - e) * -75}deg)`;
    dom.front.style.opacity = String(fade);
    dom.hook.style.transform = `rotateY(${(1 - t) * 78}deg)`;

    const ex = lerp(it.sideW / 2 + 14, it.frontW * 0.3 + 18, t);
    const ey = lerp(58, 50, t);
    dom.tag.style.transform = `translate3d(${ex}px,${ey}px,0) rotate(${reduce ? -4 : it.ta}deg)`;
    dom.str.setAttribute(
      "d",
      `M0 36Q${ex / 2} ${Math.max(36, ey) + 12} ${ex} ${ey}`,
    );
  }, []);

  // Initialize physics, resize scaling, decode images, and start rAF loop
  useEffect(() => {
    let cancelled = false;
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    physicsRef.current = products.map((p) => ({
      sideW: p.images.side.bodyWidth * K,
      frontW: p.images.front.bodyWidth * K,
      slot: 0,
      p: 0,
      pv: 0,
      x: 0,
      xv: 0,
      tx: 0,
      a: 0,
      av: 0,
      ta: -4,
      tav: 0,
      last: "",
    }));

    activeRef.current = -1;
    openRef.current = null;
    shownRef.current = false;
    runningRef.current = true;

    const fit = () => {
      const wrap = stageWrapRef.current;
      const stage = stageRef.current;
      if (!wrap || !stage || !wrap.parentElement) return;
      const s = Math.min(1, (wrap.parentElement.clientWidth - 32) / STAGE_W);
      scaleRef.current = s;
      stage.style.transform = `scale(${s})`;
      wrap.style.height = `${STAGE_H * s}px`;
      if (shownRef.current && openRef.current !== null) {
        sizeDetail(openRef.current);
      }
    };

    window.addEventListener("resize", fit);
    fit();

    let rafId = 0;
    let prev = performance.now();

    const frame = (now: number) => {
      if (cancelled) return;
      const steps = Math.min(4, Math.round((now - prev) / 16.67) || 1);
      prev = now;
      const items = physicsRef.current;

      for (let s = 0; s < steps; s++) {
        items.forEach((it, i) => {
          it.pv =
            (it.pv + ((i === activeRef.current ? 1 : 0) - it.p) * 0.08) * 0.72;
          it.p += it.pv;
        });
        layoutTargets();
        items.forEach((it) => {
          const before = it.xv;
          it.xv = (it.xv + (it.tx - it.x) * 0.07) * 0.76;
          it.x += it.xv;
          it.av = (it.av - (it.xv - before) * 0.03 - it.a * 0.03) * 0.9;
          it.a = clamp(it.a + it.av, -5, 5);
          it.tav = (it.tav + (-it.a * 0.5 - 4 - it.ta) * 0.06) * 0.84;
          it.ta = clamp(it.ta + it.tav, -20, 20);
        });
      }

      items.forEach((it, idx) => renderItem(it, idx));
      if (runningRef.current && !cancelled) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const viewImgs = domRefs.current
      .flatMap((d) => [d?.side, d?.front])
      .filter((img): img is HTMLImageElement => Boolean(img));

    Promise.all(viewImgs.map((im) => im.decode().catch(() => {}))).then(() => {
      if (cancelled) return;
      if (products.length > 0) {
        setActive(0);
      }
      layoutTargets();
      const skipIntro = reduceMotionRef.current;
      physicsRef.current.forEach((it, i) => {
        it.x = it.tx + (skipIntro ? 0 : 600 + i * 50);
      });
      rafId = requestAnimationFrame((t) => {
        prev = t;
        frame(t);
      });
    });

    return () => {
      cancelled = true;
      runningRef.current = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", fit);
      if (pendingTimerRef.current) clearTimeout(pendingTimerRef.current);
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    };
  }, [layoutTargets, products, renderItem, setActive, sizeDetail]);

  const openDetail = useCallback(
    (idx: number) => {
      if (openRef.current !== null) return;
      openRef.current = idx;
      setActive(idx);
      const it = physicsRef.current[idx];
      if (!it) return;

      setTimeout(() => {
        if (openRef.current !== idx) return;
        shownRef.current = true;
        setOpenIdx(idx);
        setIsOpen(true);
        setTakenIdx(idx);

        requestAnimationFrame(() => {
          const frontImg = domRefs.current[idx]?.front;
          const detailEl = detailRef.current;
          const dHang = dHangRef.current;
          const dFront = dFrontRef.current;
          const wire = wireRef.current;
          if (!frontImg || !detailEl || !dHang || !dFront || !wire) return;

          const railRect = frontImg.getBoundingClientRect();
          detailEl.style.visibility = "visible";
          detailEl.scrollTop = 0;
          sizeDetail(idx);

          if (!reduceMotionRef.current) {
            flight(dHang, railRect, dFront.getBoundingClientRect(), false, 950);
            wire.animate(
              [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
              { duration: 700, delay: 150, easing: EASE, fill: "backwards" },
            );
            dHang.animate(
              [
                { rotate: "0deg" },
                { rotate: "1.2deg" },
                { rotate: "-.5deg" },
                { rotate: "0deg" },
              ],
              {
                duration: 1100,
                delay: 850,
                easing: "ease-out",
                composite: "add",
              },
            );
          }

          runningRef.current = false;
          closeBtnRef.current?.focus({ preventScroll: true });
        });
      }, it.p > 0.85 ? 0 : 320);
    },
    [setActive, sizeDetail],
  );

  const closeDetail = useCallback(() => {
    const idx = openRef.current;
    if (idx === null) return;
    if (!shownRef.current) {
      openRef.current = null;
      setOpenIdx(null);
      return;
    }

    shownRef.current = false;
    setIsOpen(false);
    setView("front");

    const dFront = dFrontRef.current;
    const dHang = dHangRef.current;
    const wire = wireRef.current;
    const detailEl = detailRef.current;
    const frontImg = domRefs.current[idx]?.front;

    if (!dFront || !dHang || !wire || !detailEl || !frontImg) {
      openRef.current = null;
      setOpenIdx(null);
      setTakenIdx(null);
      return;
    }

    const viewRect = dFront.getBoundingClientRect();

    requestAnimationFrame(() => {
      setIsFlying(true);
      const anim = reduceMotionRef.current
        ? null
        : flight(dHang, frontImg.getBoundingClientRect(), viewRect, true, 750);
      const wireAnim = reduceMotionRef.current
        ? null
        : wire.animate(
            [
              { transform: "scaleY(1)", opacity: 1 },
              { transform: "scaleY(0)", opacity: 0 },
            ],
            { duration: 380, easing: "ease-in", fill: "forwards" },
          );

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        setTakenIdx(null);
        detailEl.style.visibility = "hidden";
        setIsFlying(false);
        anim?.cancel();
        wireAnim?.cancel();
        openRef.current = null;
        setOpenIdx(null);
        runningRef.current = true;

        let prev = performance.now();
        const resumeFrame = (now: number) => {
          const steps = Math.min(4, Math.round((now - prev) / 16.67) || 1);
          prev = now;
          const items = physicsRef.current;
          for (let s = 0; s < steps; s++) {
            items.forEach((it, i) => {
              it.pv =
                (it.pv + ((i === activeRef.current ? 1 : 0) - it.p) * 0.08) *
                0.72;
              it.p += it.pv;
            });
            layoutTargets();
            items.forEach((it) => {
              const before = it.xv;
              it.xv = (it.xv + (it.tx - it.x) * 0.07) * 0.76;
              it.x += it.xv;
              it.av = (it.av - (it.xv - before) * 0.03 - it.a * 0.03) * 0.9;
              it.a = clamp(it.a + it.av, -5, 5);
              it.tav = (it.tav + (-it.a * 0.5 - 4 - it.ta) * 0.06) * 0.84;
              it.ta = clamp(it.ta + it.tav, -20, 20);
            });
          }
          items.forEach((it, i) => renderItem(it, i));
          if (runningRef.current) requestAnimationFrame(resumeFrame);
        };
        requestAnimationFrame(resumeFrame);
      };

      if (anim) {
        anim.onfinish = done;
        setTimeout(done, 900);
      } else {
        done();
      }
    });
  }, [layoutTargets, renderItem, setView]);

  const switchTo = useCallback(
    (targetIdx: number) => {
      const current = openRef.current;
      if (!shownRef.current || switchingRef.current || current === null) return;
      const j = (targetIdx + products.length) % products.length;
      if (j === current) return;

      switchingRef.current = true;
      const dir = j > current ? 1 : -1;

      setTakenIdx(j);
      setActive(j);
      physicsRef.current.forEach((it, k) => {
        it.p = k === j ? 1 : 0;
        it.pv = 0;
      });
      layoutTargets();
      physicsRef.current.forEach((it, idx) => {
        it.x = it.tx;
        it.xv = 0;
        it.last = "";
        renderItem(it, idx);
      });
      openRef.current = j;

      const dHang = dHangRef.current;
      const card = cardRef.current;
      if (!dHang || !card) {
        setOpenIdx(j);
        switchingRef.current = false;
        return;
      }

      const out = dHang.animate(
        [
          { opacity: 1, translate: "0 0" },
          { opacity: 0, translate: `${-60 * dir}px 0` },
        ],
        { duration: 260, easing: "ease-in", fill: "forwards" },
      );
      const dim = card.animate([{ opacity: 1 }, { opacity: 0.35 }], {
        duration: 200,
        fill: "forwards",
      });

      const preload = new Image();
      preload.src = products[j].images.front.url;
      Promise.all([out.finished, preload.decode().catch(() => {})]).then(() => {
        setOpenIdx(j);
        requestAnimationFrame(() => {
          sizeDetail(j);
          out.cancel();
          dim.cancel();
          dHang.animate(
            [
              { opacity: 0, translate: `${70 * dir}px 0` },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 520, easing: EASE },
          );
          card.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 350 });
          switchingRef.current = false;
        });
      });
    },
    [layoutTargets, products, renderItem, setActive, sizeDetail],
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (openRef.current !== null) {
        if (e.key === "Escape") closeDetail();
        if (step) switchTo(openRef.current + step);
      } else if (step && products.length > 0) {
        setActive((activeRef.current + step + products.length) % products.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDetail, products.length, setActive, switchTo]);

  const handlePointerMoveItem = (
    idx: number,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (openRef.current !== null || (!e.movementX && !e.movementY)) return;
    if (idx === activeRef.current) {
      pendingRef.current = -1;
      if (pendingTimerRef.current) clearTimeout(pendingTimerRef.current);
    } else if (idx !== pendingRef.current) {
      pendingRef.current = idx;
      if (pendingTimerRef.current) clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = setTimeout(() => {
        setActive(pendingRef.current);
        pendingRef.current = -1;
      }, HOVER_DELAY);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const mx =
      (e.clientX - stage.getBoundingClientRect().left) / scaleRef.current;
    const dx =
      lastPointerXRef.current === null
        ? 0
        : clamp(mx - lastPointerXRef.current, -30, 30);
    lastPointerXRef.current = mx;
    physicsRef.current.forEach((it) => {
      const near = 1 - Math.abs(mx - it.x) / Math.max(50, it.slot / 2);
      if (near > 0) it.av += dx * 0.006 * near;
    });
  };

  const handleAddClick = () => {
    const res = addToBag();
    if (!res.ok && res.reason === "pick_size") {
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

  const captionProduct = products[captionIdx] ?? products[0];

  return (
    <div className={`mlg-root ${isOpen ? "mlg-is-open" : ""}`}>
      <section className="mlg-rack-section">
        <div className="mlg-stage-wrap" ref={stageWrapRef}>
          <div
            className="mlg-stage"
            ref={stageRef}
            onPointerMove={handleStagePointerMove}
            onPointerLeave={() => {
              lastPointerXRef.current = null;
            }}
          >
            <div className="mlg-rail">
              <span className="mlg-bracket mlg-bracket-left" />
              <span className="mlg-bracket mlg-bracket-right" />
            </div>

            <div className="mlg-items">
              {products.map((p, i) => {
                const pColor = getProductColor(p);
                const fw = pColor.images.front.width;
                const fh = pColor.images.front.height;
                const sw = pColor.images.side.width;
                const sh = pColor.images.side.height;

                return (
                  <button
                    key={p.id}
                    ref={(el) => {
                      if (!domRefs.current[i]) {
                        domRefs.current[i] = {
                          el: null,
                          swing: null,
                          hook: null,
                          side: null,
                          front: null,
                          tag: null,
                          str: null,
                        };
                      }
                      domRefs.current[i].el = el;
                    }}
                    type="button"
                    className={`mlg-item ${takenIdx === i ? "mlg-item-taken" : ""}`}
                    style={{ zIndex: 20 - i }}
                    aria-label={`${p.name}, $${p.price}`}
                    aria-pressed={activeIdx === i}
                    onClick={() => openDetail(i)}
                    onFocus={() => setActive(i)}
                    onPointerMove={(e) => handlePointerMoveItem(i, e)}
                  >
                    <div
                      className="mlg-swing"
                      ref={(el) => {
                        if (domRefs.current[i]) domRefs.current[i].swing = el;
                      }}
                    >
                      <div className="mlg-hook-wrap">
                        <div
                          className="mlg-hook"
                          ref={(el) => {
                            if (domRefs.current[i]) domRefs.current[i].hook = el;
                          }}
                        >
                          <HookSvg />
                        </div>
                      </div>

                      <div className="mlg-views">
                        <img
                          ref={(el) => {
                            if (domRefs.current[i]) domRefs.current[i].side = el;
                          }}
                          src={pColor.images.side.url}
                          alt=""
                          width={sw * K}
                          height={sh * K}
                          style={{ left: `${(-sw * K) / 2}px` }}
                        />
                        <img
                          ref={(el) => {
                            if (domRefs.current[i]) domRefs.current[i].front = el;
                          }}
                          src={pColor.images.front.url}
                          alt={`${p.name} in ${pColor.colorName}`}
                          width={fw * K}
                          height={fh * K}
                          style={{ left: `${(-fw * K) / 2}px` }}
                        />
                      </div>

                      <svg className="mlg-string" aria-hidden="true">
                        <path
                          ref={(el) => {
                            if (domRefs.current[i]) domRefs.current[i].str = el;
                          }}
                          d=""
                        />
                      </svg>

                      <div
                        className="mlg-tag"
                        ref={(el) => {
                          if (domRefs.current[i]) domRefs.current[i].tag = el;
                        }}
                      >
                        <div className="mlg-card">
                          <i className="mlg-eyelet" />
                          <span className="mlg-card-no">
                            No. {pad(p.indexNumber)}
                          </span>
                          <span className="mlg-card-price">
                            <sup>$</sup>
                            {p.price}
                          </span>
                          <span className="mlg-card-meta">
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
        </div>

        {captionProduct && (
          <div className={`mlg-caption ${captionSwap ? "mlg-caption-swap" : ""}`}>
            <span>{captionProduct.name}</span>
            <span className="mlg-cap-price">${captionProduct.price}</span>
            {captionProduct.colors.length > 1 && (
              <div className="mlg-cap-swatches" role="group" aria-label="Color options">
                {captionProduct.colors.map((c) => {
                  const activeC = getProductColor(captionProduct);
                  const isOn = c.colorId === activeC.colorId;
                  return (
                    <button
                      key={c.colorId}
                      type="button"
                      title={c.colorName}
                      aria-label={`Select ${c.colorName}`}
                      aria-pressed={isOn}
                      onClick={() => handleRailColorSelect(captionIdx, c.colorId)}
                      className={`mlg-cap-swatch-btn ${isOn ? "mlg-cap-swatch-btn-on" : ""}`}
                      style={{ backgroundColor: c.swatchHex }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
        <p className="mlg-hint">
          Hover a piece to turn it around · Click to take it down
        </p>
      </section>

      <section
        ref={detailRef}
        className={`mlg-detail ${isFlying ? "mlg-detail-flying" : ""}`}
        aria-hidden={!isOpen}
      >
        <button
          ref={closeBtnRef}
          className="mlg-close"
          type="button"
          aria-label="Back to the rail"
          onClick={closeDetail}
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

        <div className="mlg-d-info">
          {openProduct && (
            <>
              <div className="mlg-card-label" ref={cardRef}>
                <div className="mlg-cl-head">
                  <span>
                    No. <b>{pad(openProduct.indexNumber)}</b> /{" "}
                    <span>{pad(products.length)}</span>
                  </span>
                  <span className="mlg-cl-price">${openProduct.price}</span>
                </div>

                <h2 className="mlg-cl-title">{openProduct.name}</h2>
                <p className="mlg-cl-desc">{openProduct.description}</p>

                <div className="mlg-cl-row">
                  <div className="mlg-seg" data-v={view} role="tablist">
                    <button
                      type="button"
                      className={`mlg-seg-btn ${view === "front" ? "mlg-seg-btn-on" : ""}`}
                      role="tab"
                      aria-selected={view === "front"}
                      onClick={() => setView("front")}
                    >
                      Front
                    </button>
                    <button
                      type="button"
                      className={`mlg-seg-btn ${view === "back" ? "mlg-seg-btn-on" : ""}`}
                      role="tab"
                      aria-selected={view === "back"}
                      onClick={() => setView("back")}
                    >
                      Back
                    </button>
                  </div>
                  <div className="mlg-swatch">
                    {openProduct.colors.length > 1 ? (
                      <>
                        <div
                          className="mlg-swatches"
                          role="radiogroup"
                          aria-label="Choose a color"
                        >
                          {openProduct.colors.map((color) => {
                            const isSelected =
                              color.colorId === activeColor?.colorId;
                            return (
                              <button
                                key={color.colorId}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={color.colorName}
                                title={color.colorName}
                                onClick={() => selectColor(color.colorId)}
                                className={`mlg-swatch-btn ${isSelected ? "mlg-swatch-btn-on" : ""}`}
                                style={{ backgroundColor: color.swatchHex }}
                              />
                            );
                          })}
                        </div>
                        <span>{activeColor?.colorName}</span>
                      </>
                    ) : (
                      <>
                        <i style={{ background: activeColor?.swatchHex }} />
                        <span>{activeColor?.colorName}</span>
                      </>
                    )}
                  </div>
                </div>

                <p className="mlg-cl-label">Choose a size</p>
                <div className="mlg-sizes" ref={sizesRef}>
                  {(activeColor?.variants ?? openProduct.variants).map(
                    (variant) => (
                      <button
                        key={variant.sku}
                        type="button"
                        disabled={!variant.isAvailable}
                        aria-label={
                          variant.isAvailable
                            ? variant.size
                            : `${variant.size}, sold out`
                        }
                        className={`mlg-size ${selectedSize === variant.size ? "mlg-size-on" : ""}`}
                        onClick={() => selectSize(variant.size)}
                      >
                        {variant.size}
                      </button>
                    ),
                  )}
                </div>

                <dl className="mlg-specs">
                  <div>
                    <dt>Fabric</dt>
                    <dd>{openProduct.specs.fabric}</dd>
                  </div>
                  <div>
                    <dt>Fit</dt>
                    <dd>{openProduct.specs.fit}</dd>
                  </div>
                  <div>
                    <dt>Care</dt>
                    <dd>{openProduct.specs.care}</dd>
                  </div>
                </dl>

                <button
                  className="mlg-add"
                  type="button"
                  onClick={handleAddClick}
                >
                  <span>{addFeedback}</span>
                  <span className="mlg-add-end">
                    <span>${openProduct.price}</span>
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      aria-hidden="true"
                    >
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

              <div className="mlg-pager">
                <button
                  type="button"
                  aria-label="Previous piece"
                  onClick={() => openIdx !== null && switchTo(openIdx - 1)}
                >
                  &larr;
                </button>
                <span>
                  {openIdx !== null
                    ? `${pad(openIdx + 1)} / ${pad(products.length)}`
                    : ""}
                </span>
                <button
                  type="button"
                  aria-label="Next piece"
                  onClick={() => openIdx !== null && switchTo(openIdx + 1)}
                >
                  &rarr;
                </button>
              </div>
            </>
          )}
        </div>

        <div className="mlg-d-stage">
          <span className="mlg-d-num" aria-hidden="true">
            {openProduct ? pad(openProduct.indexNumber) : ""}
          </span>
          <div className="mlg-d-hang" ref={dHangRef}>
            <div className="mlg-wire" ref={wireRef} />
            <div
              className="mlg-d-hook"
              ref={dHookRef}
              style={{ left: `${hookSize.left}px`, top: `${hookSize.top}px` }}
            >
              <HookSvg width={hookSize.w} height={hookSize.h} className="mlg-hook" />
            </div>
            <div
              className={`mlg-d-imgs ${view === "back" ? "mlg-d-imgs-back" : ""}`}
            >
              <img
                ref={dFrontRef}
                className="mlg-d-front"
                src={activeColor?.images.front.url}
                alt={openProduct ? `${openProduct.name} in ${activeColor?.colorName ?? ""}` : ""}
              />
              <img
                ref={dBackRef}
                className="mlg-d-back"
                src={activeColor?.images.back.url}
                alt={openProduct ? `${openProduct.name} back view` : ""}
                onLoad={() => {
                  if (openRef.current !== null) sizeDetail(openRef.current);
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
