/* © 2026 @coding.stella. All rights reserved. */

const PIECES = [
  {
    name: "Heavyweight Tee", price: 85, color: "Ecru", swatch: "#e6e0d2", soldOut: ["XL"],
    desc: "Dense 280gsm cotton jersey, garment-washed for a broken-in hand. A dropped shoulder and a ribbed neck that keeps its shape wash after wash.",
    fabric: "100% cotton, 280gsm", fit: "Relaxed", care: "30° wash, dry flat",
    front: [428, 537, 388], side: [129, 544, 89],
  },
  {
    name: "Breton Long Sleeve", price: 140, color: "Navy", swatch: "#2e3a5c", soldOut: ["XS"],
    desc: "Tightly knit cotton in a classic stripe. A wide boat neck, a straight body and long sleeves made to be pushed up.",
    fabric: "100% cotton jersey", fit: "Regular", care: "30° wash",
    front: [413, 529, 373], side: [133, 543, 93],
  },
  {
    name: "Oxford Shirt", price: 180, color: "Sky", swatch: "#a9c2e2", soldOut: [],
    desc: "Soft-washed oxford cloth with a button-down collar, a single chest pocket and a curved hem that sits well tucked or out.",
    fabric: "100% cotton oxford", fit: "Regular", care: "40° wash, warm iron",
    front: [418, 531, 378], side: [151, 549, 111],
  },
  {
    name: "Lambswool Cardigan", price: 360, color: "Olive", swatch: "#5f6b3b", soldOut: ["XS", "S"],
    desc: "Brushed lambswool in a chunky knit. A deep V-neck, five corozo buttons and ribbed cuffs that hold their shape.",
    fabric: "100% lambswool", fit: "Relaxed", care: "Hand wash cold",
    front: [425, 538, 385], side: [148, 534, 108],
  },
  {
    name: "Loopback Crew", price: 120, color: "Rust", swatch: "#a6603f", soldOut: ["XS"],
    desc: "Loopback cotton fleece with a dry, slightly raw handle. Dropped shoulders, ribbed trims and a body cut a little roomy.",
    fabric: "100% cotton loopback", fit: "Roomy", care: "30° wash",
    front: [425, 522, 385], side: [139, 537, 99],
  },
  {
    name: "Fleece Hoodie", price: 210, color: "Heather", swatch: "#b7b8ba", soldOut: ["L"],
    desc: "Heavy brushed fleece, soft on the inside. A double-layer hood, flat drawcords and a deep kangaroo pocket.",
    fabric: "80% cotton, 20% recycled poly", fit: "Relaxed", care: "30° wash",
    front: [425, 545, 385], side: [189, 545, 149],
  },
  {
    name: "Garment-Dyed Crew", price: 185, color: "Stone", swatch: "#c9c8b8", soldOut: [],
    desc: "Dyed after sewing, so every seam takes the colour a little differently. Mid-weight fleece with ribbed trims.",
    fabric: "100% cotton fleece", fit: "Regular", care: "30° wash, inside out",
    front: [422, 537, 382], side: [139, 547, 99],
  },
  {
    name: "Boxy Tee", price: 85, color: "Black", swatch: "#1f1f20", soldOut: ["XS"],
    desc: "A wide, cropped tee in heavyweight jersey. Boxy through the body with a slightly raised neckline.",
    fabric: "100% cotton, 260gsm", fit: "Boxy, cropped", care: "30° wash",
    front: [420, 529, 380], side: [134, 545, 94],
  },
];

const SIZES = ["XS", "S", "M", "L", "XL"];
const K = 0.72;
const GAP = 40;
const STAGE_W = 1200;
const STAGE_H = 500;
const HOVER_DELAY = 90;
const EASE = "cubic-bezier(.22,.9,.24,1)";

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const pad = (n) => String(n).padStart(2, "0");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let hookId = 0;
function hookSVG(w = 40, h = 50) {
  const id = "hk" + hookId++;
  const d = "M20 50V31C20 24 29.5 21.5 29.5 12.5C29.5 5 24.8 1.2 19.8 1.2C14.3 1.2 10.6 5 10.6 10.4";
  return `
  <svg class="hook" viewBox="0 0 40 50" width="${w}" height="${h}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}" x2="1">
        <stop offset="0" stop-color="#5d5e61"/><stop offset=".35" stop-color="#d9dadd"/>
        <stop offset=".55" stop-color="#8c8d91"/><stop offset="1" stop-color="#4c4d50"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke-linecap="round">
      <path d="${d}" stroke="rgba(0,0,0,.18)" stroke-width="3.6" transform="translate(.8 1.2)"/>
      <path d="${d}" stroke="#56575a" stroke-width="3.4"/>
      <path d="${d}" stroke="url(#${id})" stroke-width="2.4"/>
      <path d="${d}" stroke="#f4f5f7" stroke-opacity=".75" stroke-width=".7" transform="translate(-.5 -.3)"/>
    </g>
  </svg>`;
}

const items = PIECES.map((p, i) => {
  const n = i + 1;
  const [fw, fh, fBody] = p.front;
  const [sw, sh, sBody] = p.side;

  const el = document.createElement("button");
  el.className = "item";
  el.type = "button";
  el.style.zIndex = 20 - i;
  el.setAttribute("aria-label", `${p.name}, $${p.price}`);
  el.innerHTML = `
    <div class="swing">
      <div class="hook-wrap">${hookSVG()}</div>
      <div class="views">
        <img class="side"  src="images/side-${n}.webp"  alt="" width="${sw * K}" height="${sh * K}" style="left:${(-sw * K) / 2}px">
        <img class="front" src="images/front-${n}.webp" alt="" width="${fw * K}" height="${fh * K}" style="left:${(-fw * K) / 2}px">
      </div>
      <svg class="string" aria-hidden="true"><path d=""/></svg>
      <div class="tag">
        <div class="card">
          <i class="eyelet"></i>
          <span class="no">No. ${pad(n)}</span>
          <span class="price"><sup>$</sup>${p.price}</span>
          <span class="meta">${p.color}</span>
        </div>
      </div>
    </div>`;
  $("items").appendChild(el);
  el.addEventListener("click", () => openDetail(i));
  el.addEventListener("focus", () => setActive(i));

  return {
    el,
    swing: el.querySelector(".swing"),
    hook: el.querySelector(".hook"),
    side: el.querySelector(".side"),
    front: el.querySelector(".front"),
    tag: el.querySelector(".tag"),
    str: el.querySelector(".string path"),
    sideW: sBody * K,
    frontW: fBody * K,
    p: 0, pv: 0,
    x: 0, xv: 0, tx: 0,
    a: 0, av: 0,
    ta: -4, tav: 0,
    last: "",
  };
});

let active = -1;
let captionTimer = 0;
function setActive(i) {
  if (i === active) return;
  active = i;
  items.forEach((it, j) => it.el.setAttribute("aria-pressed", String(j === i)));
  $("caption").classList.add("swap");
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => {
    $("capName").textContent = PIECES[i].name;
    $("capPrice").textContent = `$${PIECES[i].price}`;
    $("caption").classList.remove("swap");
  }, 180);
}

let pending = -1;
let pendingTimer = 0;
document.addEventListener("pointermove", (e) => {
  if (open !== -1 || (!e.movementX && !e.movementY)) return;
  const el = e.target.closest?.(".item");
  const idx = el ? items.findIndex((it) => it.el === el) : -1;
  if (idx === -1 || idx === active) {
    pending = -1;
    clearTimeout(pendingTimer);
  } else if (idx !== pending) {
    pending = idx;
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { setActive(pending); pending = -1; }, HOVER_DELAY);
  }
});

document.addEventListener("keydown", (e) => {
  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (open !== -1) {
    if (e.key === "Escape") closeDetail();
    if (step) switchTo(open + step);
  } else if (step) {
    setActive((active + step + items.length) % items.length);
  }
});

const stage = $("stage");
let scale = 1;
let running = true;
let prev = performance.now();

function layoutTargets() {
  const widths = items.map((it) => lerp(it.sideW, it.frontW, clamp(it.p, 0, 1)) + GAP);
  let x = (STAGE_W - widths.reduce((s, w) => s + w, 0)) / 2;
  items.forEach((it, i) => {
    it.slot = widths[i];
    it.tx = x + widths[i] / 2;
    x += widths[i];
  });
}

let lastX = null;
stage.addEventListener("pointermove", (e) => {
  const mx = (e.clientX - stage.getBoundingClientRect().left) / scale;
  const dx = lastX === null ? 0 : clamp(mx - lastX, -30, 30);
  lastX = mx;
  items.forEach((it) => {
    const near = 1 - Math.abs(mx - it.x) / Math.max(50, it.slot / 2);
    if (near > 0) it.av += dx * 0.006 * near;
  });
});
stage.addEventListener("pointerleave", () => (lastX = null));

function frame(now) {
  const steps = Math.min(4, Math.round((now - prev) / 16.67) || 1);
  prev = now;

  for (let s = 0; s < steps; s++) {
    items.forEach((it, i) => {
      it.pv = (it.pv + ((i === active ? 1 : 0) - it.p) * 0.08) * 0.72;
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
  items.forEach(render);
  if (running) requestAnimationFrame(frame);
}

function render(it) {
  const e = clamp(it.p, 0, 1.05);
  const t = clamp(e, 0, 1);
  const ang = reduce ? 0 : it.a;

  const key = `${it.x.toFixed(2)}|${e.toFixed(4)}|${ang.toFixed(3)}|${it.ta.toFixed(3)}`;
  if (key === it.last) return;
  it.last = key;

  const w = lerp(it.sideW, it.frontW, t);
  it.el.style.width = `${w}px`;
  it.el.style.transform = `translate3d(${it.x - w / 2}px,0,0)`;
  it.swing.style.transform = `rotate(${ang}deg)`;

  const fade = smooth(0.18, 0.72, e);
  it.side.style.transform = `rotateY(${e * 75}deg)`;
  it.side.style.opacity = 1 - fade;
  it.front.style.transform = `rotateY(${(1 - e) * -75}deg)`;
  it.front.style.opacity = fade;
  it.hook.style.transform = `rotateY(${(1 - t) * 78}deg)`;

  const ex = lerp(it.sideW / 2 + 14, it.frontW * 0.3 + 18, t);
  const ey = lerp(58, 50, t);
  it.tag.style.transform = `translate3d(${ex}px,${ey}px,0) rotate(${reduce ? -4 : it.ta}deg)`;
  it.str.setAttribute("d", `M0 36Q${ex / 2} ${Math.max(36, ey) + 12} ${ex} ${ey}`);
}

const detail = $("detail");
const dHang = $("dHang");
const dImgs = $("dImgs");
const dFront = $("dFront");
const dBack = $("dBack");
const dSizes = $("dSizes");
const wire = $("wire");
const segBtns = [...document.querySelectorAll(".seg-btn")];
let open = -1;
let shown = false;
let switching = false;

function sizeDetail(i) {
  const [fw, fh] = PIECES[i].front;
  const H = Math.round(Math.min(innerHeight * (innerWidth <= 860 ? 0.5 : 0.62), 620));
  const r = H / (fh * K);
  const frontW = (fw / fh) * H;
  const backW = dBack.naturalWidth ? (dBack.naturalWidth / dBack.naturalHeight) * H : frontW;
  dFront.style.cssText = `height:${H}px;width:${frontW}px;left:${-frontW / 2}px`;
  dBack.style.cssText = `height:${H}px;width:${backW}px;left:${-backW / 2}px`;
  $("dHook").innerHTML = hookSVG(40 * r, 50 * r);
  $("dHook").style.cssText = `left:${-20 * r}px;top:${-47 * r}px`;
  wire.style.top = `calc(${-46 * r}px - 100vh)`;
}

function fillDetail(i) {
  const p = PIECES[i];
  dFront.src = `images/front-${i + 1}.webp`;
  dBack.src = `images/back-${i + 1}.webp`;
  $("dIdx").textContent = pad(i + 1);
  $("dNum").textContent = pad(i + 1);
  $("dCount").textContent = pad(PIECES.length);
  $("pagerText").textContent = `${pad(i + 1)} / ${pad(PIECES.length)}`;
  $("dName").textContent = p.name;
  $("dPrice").textContent = `$${p.price}`;
  $("dAddPrice").textContent = `$${p.price}`;
  $("dDesc").textContent = p.desc;
  $("dColour").textContent = p.color;
  $("dSwatch").style.background = p.swatch;
  $("dSpecs").innerHTML = [["Fabric", p.fabric], ["Fit", p.fit], ["Care", p.care]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  dSizes.innerHTML = SIZES.map((s) => p.soldOut.includes(s)
    ? `<button type="button" class="size" disabled aria-label="${s}, sold out">${s}</button>`
    : `<button type="button" class="size">${s}</button>`
  ).join("");
  $("addText").textContent = "Add to bag";
  setView("front", true);
}

function setView(v, instant) {
  segBtns.forEach((b) => {
    b.classList.toggle("on", b.dataset.view === v);
    b.setAttribute("aria-selected", String(b.dataset.view === v));
  });
  $("seg").dataset.v = v;
  if (instant) dImgs.style.transition = "none";
  dImgs.classList.toggle("show-back", v === "back");
  if (instant) { dImgs.offsetWidth; dImgs.style.transition = ""; }
}
segBtns.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));

dSizes.addEventListener("click", (e) => {
  const b = e.target.closest(".size");
  if (b && !b.disabled) dSizes.querySelectorAll(".size").forEach((x) => x.classList.toggle("on", x === b));
});

$("add").addEventListener("click", () => {
  const picked = dSizes.querySelector(".size.on");
  if (picked) {
    $("addText").textContent = `Added: size ${picked.textContent}`;
    return;
  }
  $("addText").textContent = "Pick a size first";
  dSizes.animate(
    [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }],
    { duration: 300, easing: "ease-in-out" }
  );
});

function flight(railRect, viewRect, toRail, duration) {
  const s = railRect.width / viewRect.width;
  const dx = railRect.left + railRect.width / 2 - (viewRect.left + viewRect.width / 2);
  const dy = railRect.top - viewRect.top;
  const onRail = { transform: `translate(${dx}px,${dy}px) scale(${s})` };
  const inView = { transform: "none" };
  return dHang.animate(toRail ? [inView, onRail] : [onRail, inView],
    { duration, easing: EASE, fill: toRail ? "forwards" : "none" });
}

function openDetail(i) {
  if (open !== -1) return;
  open = i;
  setActive(i);
  const it = items[i];

  setTimeout(() => {
    if (open !== i) return;
    shown = true;
    fillDetail(i);
    const railRect = it.front.getBoundingClientRect();

    detail.style.visibility = "visible";
    detail.setAttribute("aria-hidden", "false");
    detail.scrollTop = 0;
    document.body.classList.add("is-open");
    sizeDetail(i);
    it.el.classList.add("taken");

    if (!reduce) {
      flight(railRect, dFront.getBoundingClientRect(), false, 950);
      wire.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
        { duration: 700, delay: 150, easing: EASE, fill: "backwards" });
      dHang.animate(
        [{ rotate: "0deg" }, { rotate: "1.2deg" }, { rotate: "-.5deg" }, { rotate: "0deg" }],
        { duration: 1100, delay: 850, easing: "ease-out", composite: "add" });
    }
    running = false;
    $("close").focus({ preventScroll: true });
  }, it.p > 0.85 ? 0 : 320);
}

function closeDetail() {
  if (open === -1) return;
  if (!shown) { open = -1; return; }
  shown = false;
  const it = items[open];
  setView("front", true);
  running = true;
  prev = performance.now();
  requestAnimationFrame(frame);

  const viewRect = dFront.getBoundingClientRect();
  document.body.classList.remove("is-open");
  detail.setAttribute("aria-hidden", "true");

  requestAnimationFrame(() => {
    detail.classList.add("flying");
    const anim = reduce ? null : flight(it.front.getBoundingClientRect(), viewRect, true, 750);
    const wireAnim = reduce ? null : wire.animate(
      [{ transform: "scaleY(1)", opacity: 1 }, { transform: "scaleY(0)", opacity: 0 }],
      { duration: 380, easing: "ease-in", fill: "forwards" });

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      it.el.classList.remove("taken");
      detail.style.visibility = "hidden";
      detail.classList.remove("flying");
      anim?.cancel();
      wireAnim?.cancel();
      open = -1;
    };
    if (anim) {
      anim.onfinish = done;
      setTimeout(done, 900);
    } else {
      done();
    }
  });
}
$("close").addEventListener("click", closeDetail);

function switchTo(j) {
  if (!shown || switching) return;
  j = (j + items.length) % items.length;
  if (j === open) return;
  switching = true;
  const dir = j > open ? 1 : -1;

  items[open].el.classList.remove("taken");
  items[j].el.classList.add("taken");
  setActive(j);
  items.forEach((it, k) => { it.p = k === j ? 1 : 0; it.pv = 0; });
  layoutTargets();
  items.forEach((it) => { it.x = it.tx; it.xv = 0; it.last = ""; render(it); });
  open = j;

  const card = $("dCard");
  const out = dHang.animate(
    [{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: `${-60 * dir}px 0` }],
    { duration: 260, easing: "ease-in", fill: "forwards" });
  const dim = card.animate([{ opacity: 1 }, { opacity: 0.35 }], { duration: 200, fill: "forwards" });

  const next = new Image();
  next.src = `images/front-${j + 1}.webp`;
  Promise.all([out.finished, next.decode().catch(() => { })]).then(() => {
    fillDetail(j);
    sizeDetail(j);
    out.cancel();
    dim.cancel();
    dHang.animate([{ opacity: 0, translate: `${70 * dir}px 0` }, { opacity: 1, translate: "0 0" }],
      { duration: 520, easing: EASE });
    card.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 350 });
    switching = false;
  });
}
$("prev").addEventListener("click", () => switchTo(open - 1));
$("next").addEventListener("click", () => switchTo(open + 1));

function fit() {
  const wrap = $("stageWrap");
  scale = Math.min(1, (wrap.parentElement.clientWidth - 32) / STAGE_W);
  stage.style.transform = `scale(${scale})`;
  wrap.style.height = `${STAGE_H * scale}px`;
  if (shown) sizeDetail(open);
}
addEventListener("resize", fit);
fit();

const params = new URLSearchParams(location.search);
const startPiece = clamp((parseInt(params.get("piece"), 10) || 1) - 1, 0, items.length - 1);
const skipIntro = reduce || params.has("shot");

Promise.all([...document.querySelectorAll(".views img")].map((im) => im.decode().catch(() => { })))
  .then(() => {
    setActive(startPiece);
    items.forEach((it, i) => { it.p = params.has("shot") && i === startPiece ? 1 : 0; });
    layoutTargets();
    items.forEach((it, i) => { it.x = it.tx + (skipIntro ? 0 : 600 + i * 50); });
    requestAnimationFrame((t) => { prev = t; frame(t); });
  });
