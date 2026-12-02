import type { ApiProductDto, SizeCode } from "@/types/product";
import { STANDARD_SIZES } from "@/types/product";

function buildSkus(
  prefix: string,
  soldOutSizes: SizeCode[],
): ApiProductDto["skus"] {
  return STANDARD_SIZES.map((size, idx) => ({
    sku: `${prefix}-${size}`,
    size,
    stock_qty: soldOutSizes.includes(size) ? 0 : 8 + idx * 3,
  }));
}

export const MOCK_CATALOG_DTOS: ApiProductDto[] = [
  {
    id: "prod_01",
    slug: "heavyweight-tee-ecru",
    sort_order: 1,
    title: "Heavyweight Tee",
    description:
      "Dense 280gsm cotton jersey, garment-washed for a broken-in hand. A dropped shoulder and a ribbed neck that keeps its shape wash after wash.",
    base_price: 85,
    currency: "USD",
    color_label: "Ecru",
    color_hex: "#e6e0d2",
    category: "tees",
    attributes: {
      fabric: "100% cotton, 280gsm",
      fit: "Relaxed",
      care: "30° wash, dry flat",
    },
    media: {
      front: { url: "/images/front-1.webp", width: 428, height: 537, body_width: 388 },
      back: { url: "/images/back-1.webp", width: 428, height: 537, body_width: 388 },
      side: { url: "/images/side-1.webp", width: 129, height: 544, body_width: 89 },
    },
    skus: buildSkus("MLG-HVY-ECR", ["XL"]),
    color_options: [
      {
        color_id: "ecru",
        color_label: "Ecru",
        color_hex: "#e6e0d2",
        media: {
          front: { url: "/images/front-1.webp", width: 428, height: 537, body_width: 388 },
          back: { url: "/images/back-1.webp", width: 428, height: 537, body_width: 388 },
          side: { url: "/images/side-1.webp", width: 129, height: 544, body_width: 89 },
        },
        skus: buildSkus("MLG-HVY-ECR", ["XL"]),
      },
      {
        color_id: "espresso",
        color_label: "Espresso",
        color_hex: "#564238",
        media: {
          front: { url: "/images/front-1-espresso.webp", width: 428, height: 537, body_width: 388 },
          back: { url: "/images/back-1-espresso.webp", width: 426, height: 531, body_width: 386 },
          side: { url: "/images/side-1-espresso.webp", width: 129, height: 544, body_width: 89 },
        },
        skus: buildSkus("MLG-HVY-ESP", ["XS"]),
      },
    ],
  },
  {
    id: "prod_02",
    slug: "breton-long-sleeve-navy",
    sort_order: 2,
    title: "Breton Long Sleeve",
    description:
      "Tightly knit cotton in a classic stripe. A wide boat neck, a straight body and long sleeves made to be pushed up.",
    base_price: 140,
    currency: "USD",
    color_label: "Navy",
    color_hex: "#2e3a5c",
    category: "tees",
    attributes: {
      fabric: "100% cotton jersey",
      fit: "Regular",
      care: "30° wash",
    },
    media: {
      front: { url: "/images/front-2.webp", width: 413, height: 529, body_width: 373 },
      back: { url: "/images/back-2.webp", width: 413, height: 529, body_width: 373 },
      side: { url: "/images/side-2.webp", width: 133, height: 543, body_width: 93 },
    },
    skus: buildSkus("MLG-BRT-NVY", ["XS"]),
  },
  {
    id: "prod_03",
    slug: "oxford-shirt-sky",
    sort_order: 3,
    title: "Oxford Shirt",
    description:
      "Soft-washed oxford cloth with a button-down collar, a single chest pocket and a curved hem that sits well tucked or out.",
    base_price: 180,
    currency: "USD",
    color_label: "Sky",
    color_hex: "#a9c2e2",
    category: "shirts",
    attributes: {
      fabric: "100% cotton oxford",
      fit: "Regular",
      care: "40° wash, warm iron",
    },
    media: {
      front: { url: "/images/front-3.webp", width: 418, height: 531, body_width: 378 },
      back: { url: "/images/back-3.webp", width: 418, height: 531, body_width: 378 },
      side: { url: "/images/side-3.webp", width: 151, height: 549, body_width: 111 },
    },
    skus: buildSkus("MLG-OXF-SKY", []),
  },
  {
    id: "prod_04",
    slug: "lambswool-cardigan-olive",
    sort_order: 4,
    title: "Lambswool Cardigan",
    description:
      "Brushed lambswool in a chunky knit. A deep V-neck, five corozo buttons and ribbed cuffs that hold their shape.",
    base_price: 360,
    currency: "USD",
    color_label: "Olive",
    color_hex: "#5f6b3b",
    category: "knitwear",
    attributes: {
      fabric: "100% lambswool",
      fit: "Relaxed",
      care: "Hand wash cold",
    },
    media: {
      front: { url: "/images/front-4.webp", width: 425, height: 538, body_width: 385 },
      back: { url: "/images/back-4.webp", width: 425, height: 538, body_width: 385 },
      side: { url: "/images/side-4.webp", width: 148, height: 534, body_width: 108 },
    },
    skus: buildSkus("MLG-LMB-OLV", ["XS", "S"]),
  },
  {
    id: "prod_05",
    slug: "loopback-crew-rust",
    sort_order: 5,
    title: "Loopback Crew",
    description:
      "Loopback cotton fleece with a dry, slightly raw handle. Dropped shoulders, ribbed trims and a body cut a little roomy.",
    base_price: 120,
    currency: "USD",
    color_label: "Rust",
    color_hex: "#a6603f",
    category: "fleece",
    attributes: {
      fabric: "100% cotton loopback",
      fit: "Roomy",
      care: "30° wash",
    },
    media: {
      front: { url: "/images/front-5.webp", width: 425, height: 522, body_width: 385 },
      back: { url: "/images/back-5.webp", width: 425, height: 522, body_width: 385 },
      side: { url: "/images/side-5.webp", width: 139, height: 537, body_width: 99 },
    },
    skus: buildSkus("MLG-LPB-RST", ["XS"]),
  },
  {
    id: "prod_06",
    slug: "fleece-hoodie-heather",
    sort_order: 6,
    title: "Fleece Hoodie",
    description:
      "Heavy brushed fleece, soft on the inside. A double-layer hood, flat drawcords and a deep kangaroo pocket.",
    base_price: 210,
    currency: "USD",
    color_label: "Heather",
    color_hex: "#b7b8ba",
    category: "fleece",
    attributes: {
      fabric: "80% cotton, 20% recycled poly",
      fit: "Relaxed",
      care: "30° wash",
    },
    media: {
      front: { url: "/images/front-6.webp", width: 425, height: 545, body_width: 385 },
      back: { url: "/images/back-6.webp", width: 425, height: 545, body_width: 385 },
      side: { url: "/images/side-6.webp", width: 189, height: 545, body_width: 149 },
    },
    skus: buildSkus("MLG-FLC-HTH", ["L"]),
  },
  {
    id: "prod_07",
    slug: "garment-dyed-crew-stone",
    sort_order: 7,
    title: "Garment-Dyed Crew",
    description:
      "Dyed after sewing, so every seam takes the colour a little differently. Mid-weight fleece with ribbed trims.",
    base_price: 185,
    currency: "USD",
    color_label: "Stone",
    color_hex: "#c9c8b8",
    category: "fleece",
    attributes: {
      fabric: "100% cotton fleece",
      fit: "Regular",
      care: "30° wash, inside out",
    },
    media: {
      front: { url: "/images/front-7.webp", width: 422, height: 537, body_width: 382 },
      back: { url: "/images/back-7.webp", width: 422, height: 537, body_width: 382 },
      side: { url: "/images/side-7.webp", width: 139, height: 547, body_width: 99 },
    },
    skus: buildSkus("MLG-GDC-STN", []),
  },
  {
    id: "prod_08",
    slug: "boxy-tee-black",
    sort_order: 8,
    title: "Boxy Tee",
    description:
      "A wide, cropped tee in heavyweight jersey. Boxy through the body with a slightly raised neckline.",
    base_price: 85,
    currency: "USD",
    color_label: "Black",
    color_hex: "#1f1f20",
    category: "tees",
    attributes: {
      fabric: "100% cotton, 260gsm",
      fit: "Boxy, cropped",
      care: "30° wash",
    },
    media: {
      front: { url: "/images/front-8.webp", width: 420, height: 529, body_width: 380 },
      back: { url: "/images/back-8.webp", width: 420, height: 529, body_width: 380 },
      side: { url: "/images/side-8.webp", width: 134, height: 545, body_width: 94 },
    },
    skus: buildSkus("MLG-BXY-BLK", ["XS"]),
  },
];
