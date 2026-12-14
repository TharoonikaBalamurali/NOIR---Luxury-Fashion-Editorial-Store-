import type { Photo } from "./images";

export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "One size";
export type CollectionTag = "new-arrivals" | "best-sellers" | "essentials" | "signature" | "seasonal" | "limited-edition";

export interface Colour {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  dept: "men" | "women" | "accessories";
  category: string;
  categoryLabel: string;
  price: number;
  compareAt?: number;
  colours: Colour[];
  sizes: Size[];
  /** sizes currently out of stock */
  soldOut: Size[];
  stock: number;
  photos: Photo[];
  description: string;
  composition: string;
  care: string[];
  fit: string;
  model?: { height: string; wears: Size; fit: string };
  collections: CollectionTag[];
  popularity: number;
  sold: number;
  added: string; // ISO date
}

const C = {
  ink: { name: "Ink", hex: "#111111" },
  ivory: { name: "Ivory", hex: "#F3EFE6" },
  white: { name: "White", hex: "#FFFFFF" },
  camel: { name: "Camel", hex: "#B48A5E" },
  navy: { name: "Midnight", hex: "#1E2433" },
  grey: { name: "Stone grey", hex: "#9A968E" },
  charcoal: { name: "Charcoal", hex: "#3A3A3A" },
  sand: { name: "Sand", hex: "#D8C8AE" },
  indigo: { name: "Raw indigo", hex: "#2D3550" },
  tan: { name: "Cognac", hex: "#8A5A35" },
  wine: { name: "Bordeaux", hex: "#5B1E25" },
  red: { name: "Rouge", hex: "#A0242B" },
  olive: { name: "Olive", hex: "#5A5A3C" },
  sky: { name: "Pale blue", hex: "#C9D6E3" },
  gold: { name: "Gold", hex: "#B69A64" },
  teal: { name: "Petrol", hex: "#1F4E55" },
  blush: { name: "Blush", hex: "#E5C9C0" },
  espresso: { name: "Espresso", hex: "#3B2420" },
  taupe: { name: "Taupe", hex: "#8C7B6E" },
  champagne: { name: "Champagne", hex: "#B69A64" },
};

const APPAREL: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

type Row = [
  name: string,
  price: number,
  colours: (keyof typeof C)[],
  photos: Photo[],
  description: string,
  composition: string,
  tags?: CollectionTag[],
  compareAt?: number,
];

const careWash = ["Machine wash cold, gentle cycle", "Do not tumble dry", "Cool iron on reverse", "Dry flat in shade"];
const careWool = ["Dry clean or hand wash cold", "Dry flat away from heat", "Store folded with cedar", "De-pill with a cashmere comb"];
const careTailored = ["Dry clean only", "Steam rather than iron", "Hang on a shaped hanger", "Brush after wear"];
const careLeather = ["Wipe with a soft dry cloth", "Condition every 6 months", "Store in the dust bag provided", "Keep away from direct heat"];
const careMetal = ["Wipe with a microfibre cloth", "Avoid perfume and water contact", "Store in the case provided"];

const careFor = (cat: string) => {
  if (["knitwear", "scarves"].includes(cat)) return careWool;
  if (["jackets", "blazers", "outerwear", "trousers"].includes(cat)) return careTailored;
  if (["bags", "belts", "wallets"].includes(cat)) return careLeather;
  if (["watches", "sunglasses", "jewellery"].includes(cat)) return careMetal;
  return careWash;
};

const fitFor = (cat: string) => {
  if (["t-shirts", "sweatshirts", "tops"].includes(cat)) return "Relaxed fit with a dropped shoulder. Take your usual size.";
  if (["shirts", "polo-shirts", "overshirts"].includes(cat)) return "Regular fit through the body. Size down for a closer line.";
  if (["jackets", "blazers", "outerwear"].includes(cat)) return "Tailored fit, cut to layer over knitwear. True to size.";
  if (["trousers", "denim", "skirts"].includes(cat)) return "High rise with a straight leg. True to waist size.";
  if (cat === "dresses") return "Fluid fit, falls to mid-calf on a 175 cm model.";
  if (cat === "knitwear") return "Easy fit with ribbed cuffs. True to size.";
  return "One size.";
};

const DATA: Record<string, Record<string, Row[]>> = {
  men: {
    "t-shirts": [
      ["Heavyweight Crew Tee", 2490, ["white", "ink", "grey"], [4, 46, 33], "A 240 gsm Supima cotton tee with a dense, dry hand and a collar that keeps its shape after every wash.", "100% Supima cotton", ["essentials", "best-sellers"]],
      ["Atelier Pocket Tee", 2790, ["ink", "ivory"], [64], "Garment-dyed for a softened tone, finished with a single chest pocket and a twin-needle hem.", "100% organic cotton", ["new-arrivals"]],
      ["Washed Relaxed Tee", 2290, ["white", "sand"], [80, 3, 4], "Enzyme washed jersey cut generously through the body for an easy summer silhouette.", "100% cotton jersey", ["essentials"]],
      ["Silk-Blend Crew Tee", 4290, ["ink", "ivory"], [33, 64, 46], "Cotton spun with mulberry silk for a quiet sheen that dresses up under tailoring.", "70% cotton, 30% silk", ["signature"]],
    ],
    shirts: [
      ["Poplin Dress Shirt", 4990, ["white", "sky"], [28, 65], "Two-ply 120s poplin with a semi-spread collar and mother-of-pearl buttons.", "100% cotton poplin", ["essentials", "best-sellers"]],
      ["Linen Camp Shirt", 4490, ["white", "sand"], [68, 29], "Lightweight Irish linen with a camp collar, made to be worn open over a tee.", "100% linen", ["seasonal", "new-arrivals"]],
      ["Oxford Button-Down", 3990, ["sky", "white", "navy"], [29, 28], "Soft-rolled button-down collar in a substantial oxford cloth that ages beautifully.", "100% cotton oxford", ["essentials"]],
      ["Evening Silk Shirt", 8990, ["ink"], [63, 28, 65], "Sand-washed silk with a concealed placket for evenings that call for nothing extra.", "100% mulberry silk", ["signature", "limited-edition"]],
    ],
    "polo-shirts": [
      ["Piqué Polo", 3290, ["white", "navy", "ink"], [3, 68, 33], "Classic piqué with a two-button placket and split side vents.", "100% cotton piqué", ["essentials", "best-sellers"]],
    ],
    overshirts: [
      ["Wool Flannel Overshirt", 7490, ["charcoal", "camel"], [30, 48, 15], "Brushed wool flannel with patch pockets, worn as a shirt or a light jacket.", "80% wool, 20% cashmere", ["seasonal"]],
      ["Denim Chore Overshirt", 5990, ["indigo"], [48, 30, 70], "Rinsed Japanese selvedge cut as a utility shirt with corozo buttons.", "100% cotton selvedge denim", ["new-arrivals"]],
      ["Cotton Twill Overshirt", 5490, ["olive", "sand"], [15, 30, 48], "Garment-washed twill with a boxy cut that layers over knitwear.", "100% cotton twill", ["essentials"]],
    ],
    jackets: [
      ["Single-Breasted Blazer", 18990, ["navy", "ink"], [13, 66, 91], "Half-canvassed construction in Italian wool with soft shoulders and a natural roll.", "100% virgin wool, Vitale Barberis Canonico", ["signature", "best-sellers"]],
      ["Leather Rider Jacket", 32990, ["espresso", "ink"], ["m-leather-jacket", 49, 11], "Lambskin with a waxed finish, a point collar and a clean zip front, lined in cupro.", "100% lambskin, cupro lining", ["limited-edition"]],
      ["Suede Bomber", 24990, ["tan"], [34, 16, 11], "Goat suede bomber with ribbed trims and a two-way gunmetal zip.", "100% goat suede", ["seasonal", "new-arrivals"]],
      ["Prince of Wales Suit Jacket", 21990, ["navy"], [67, 66, 13], "A softly structured jacket in Prince of Wales check, made to pair with matching trousers.", "100% wool", ["signature"]],
    ],
    trousers: [
      ["Pleated Wool Trouser", 8990, ["charcoal", "navy", "sand"], [14, 13, 91], "Single forward pleat, extended waistband and side adjusters for a clean, sculpted line.", "100% wool tropical", ["essentials", "best-sellers"]],
      ["Tailored Cotton Chino", 5490, ["sand", "navy", "olive"], [91, 14, 13], "Mid-weight gabardine chino with a tapered leg and a pressed crease.", "98% cotton, 2% elastane", ["essentials"]],
    ],
    denim: [
      ["Straight Selvedge Jean", 7990, ["indigo"], [37, 39, 15], "Fourteen-ounce Japanese selvedge with a straight leg and a mid rise.", "100% cotton selvedge denim", ["essentials", "best-sellers"]],
      ["Rinsed Trucker Jacket", 8990, ["indigo"], [70, 15, 48], "A trucker jacket in rinsed denim with a cognac corduroy collar.", "100% cotton denim, cotton corduroy collar", ["signature"]],
      ["Washed Black Jean", 7490, ["ink"], [39, 37, 91], "A slim-straight jean washed to a softened black.", "99% cotton, 1% elastane", ["new-arrivals"]],
    ],
    knitwear: [
      ["Shawl Collar Cardigan", 12990, ["charcoal", "ivory"], [51, 17], "Chunky lambswool cardigan with a generous shawl collar and horn buttons.", "100% lambswool", ["seasonal", "best-sellers"]],
      ["Cashmere Crewneck", 14990, ["olive", "camel", "ink"], ["m-green-crewneck", 51], "Two-ply Mongolian cashmere in a timeless crewneck.", "100% cashmere", ["signature", "essentials"]],
      ["Cotton Knit Vest", 5990, ["charcoal"], ["m-sweater-vest"], "A V-neck vest in a fine cotton knit, layered over a crisp poplin shirt.", "100% cotton", ["new-arrivals", "essentials"]],
    ],
    blazers: [
      ["Camel Wool Blazer", 19990, ["camel", "ink"], ["m-camel-blazer"], "A soft-shouldered blazer in brushed camel wool, made to be worn over a fine roll neck.", "100% wool flannel", ["signature", "seasonal", "best-sellers"]],
      ["Herringbone Tweed Blazer", 17990, ["taupe"], ["m-tweed-blazer"], "Half-canvassed herringbone tweed with patch pockets and a natural shoulder.", "100% wool tweed", ["seasonal", "new-arrivals"]],
    ],
    sweatshirts: [
      ["Loopback Crewneck", 4990, ["grey", "ink"], [17, 51, 64], "Heavy French terry with a raglan sleeve and a ribbed V insert.", "100% organic cotton terry", ["essentials"]],
    ],
    outerwear: [
      ["Double-Faced Wool Coat", 34990, ["camel", "charcoal"], [75], "Hand-finished double-faced wool and cashmere, unlined so it drapes rather than hangs.", "90% wool, 10% cashmere", ["signature", "seasonal"]],
      ["Waxed Field Jacket", 19990, ["olive", "ink"], [35, 74, 75], "Waxed cotton field jacket with four bellows pockets and a corduroy collar.", "100% waxed cotton", ["new-arrivals"]],
      ["Charcoal Wool Peacoat", 28990, ["charcoal"], ["m-grey-peacoat"], "A double-breasted peacoat in twill wool with wide peak lapels and horn buttons.", "90% wool, 10% cashmere", ["signature", "new-arrivals"]],
      ["Navy Melton Peacoat", 26990, ["navy"], ["m-navy-peacoat"], "Dense melton wool cut short and double-breasted, worn over a cable knit.", "100% wool melton", ["seasonal", "best-sellers"]],
    ],
  },
  women: {
    tops: [
      ["Fine Jersey Tee", 2290, ["white", "ink"], [82, 92, 12], "A slim tee in fine-gauge jersey with a slightly scooped neck.", "100% Supima cotton", ["essentials", "best-sellers"]],
      ["Draped Silk Camisole", 6990, ["ivory", "ink"], [54, 47, 43], "Bias-cut silk camisole with adjustable straps and a cowl neckline.", "100% mulberry silk", ["signature"]],
      ["Boxy Cotton Tee", 2490, ["sand", "white"], [92, 82, 12], "Boxy, cropped tee in a substantial jersey.", "100% organic cotton", ["new-arrivals"]],
    ],
    shirts: [
      ["Oversized Poplin Shirt", 4990, ["white", "sky"], [44, 47, 48], "An oversized poplin shirt with a dropped shoulder and a long curved hem.", "100% cotton poplin", ["essentials", "best-sellers"]],
      ["Washed Silk Shirt", 9990, ["ivory", "grey"], ["w-ivory-blouse", 47], "Sand-washed silk with a concealed placket and a soft point collar.", "100% silk", ["signature"]],
      ["Chambray Shirt", 4290, ["sky"], [47, 48], "Soft chambray with a relaxed body and pearlescent buttons.", "100% cotton chambray", ["new-arrivals"]],
    ],
    dresses: [
      ["Silk Column Gown", 29990, ["red", "ink"], [72, 41, 43], "A floor-length column gown in heavy silk crêpe with a sweeping train.", "100% silk crêpe", ["limited-edition", "signature"]],
      ["Off-Shoulder Midi Dress", 12990, ["wine", "ink"], [43, 72, 54], "Sculpted bodice, off-shoulder neckline and a full midi skirt.", "100% viscose crêpe", ["seasonal", "best-sellers"]],
      ["Fitted Knit Dress", 10990, ["grey", "ink"], [69, 43, 72], "A ribbed knit dress that skims the body, finished at mid-calf.", "80% viscose, 20% wool", ["essentials"]],
      ["Printed Tea Dress", 8990, ["red"], [93, 42, 9], "A printed crêpe tea dress with a fluted hem and a wrap waist.", "100% viscose", ["new-arrivals", "seasonal"]],
      ["Floral Wrap Dress", 9490, ["ivory"], [9, 93, 42], "A wrap dress in a soft floral print with flutter sleeves.", "100% viscose", ["seasonal"]],
      ["Gold Lamé Slip Dress", 18990, ["champagne"], ["w-gold-slip-dress"], "A bias-cut slip dress in liquid lamé with a draped cowl and fine straps.", "75% viscose, 25% metallised polyester", ["limited-edition", "new-arrivals"]],
      ["Linen Sundress", 7990, ["white"], [73, 9, 93], "An off-shoulder linen sundress with a tiered skirt.", "100% linen", ["new-arrivals"]],
    ],
    blazers: [
      ["Tailored Wool Blazer", 16990, ["ink", "camel"], [10, 60, 2], "Strong shoulders, a nipped waist and peak lapels in Italian wool.", "100% virgin wool", ["signature", "best-sellers"]],
      ["Piped Crêpe Suit Blazer", 21990, ["ivory"], ["w-white-piped-suit"], "An ivory crêpe blazer edged in black piping, closed with a contrast sash belt.", "100% wool crêpe, silk satin piping", ["signature", "new-arrivals"]],
      ["Colour-Block Wrap Blazer", 19990, ["ink", "white"], ["w-wrap-blazer"], "Half ivory, half black: a wrap blazer with a self-tie belt and tipped cuffs.", "100% virgin wool", ["limited-edition", "seasonal"]],
    ],
    trousers: [
      ["Wide-Leg Trouser", 7990, ["blush", "ink", "ivory"], [6, 8, 44], "High-rise, floor-grazing wide leg with front pleats.", "100% wool crêpe", ["essentials", "best-sellers"]],
      ["Striped Pleated Trouser", 8490, ["ink"], [8, 6, 44], "Tonal pinstripe trousers with a fluid pleat and a cropped length.", "70% viscose, 30% wool", ["seasonal"]],
    ],
    skirts: [
      ["Satin Midi Skirt", 6990, ["wine", "ivory"], [58, 44, 54], "Bias-cut satin midi skirt that moves as you walk.", "100% silk satin", ["signature"]],
    ],
    knitwear: [
      ["Fringed Cotton Knit", 6490, ["ivory"], [40, 56, 52], "An open-knit cotton top with a V neck and fringed hem.", "100% cotton", ["seasonal", "new-arrivals"]],
      ["Cashmere V-Neck", 13990, ["ivory", "camel", "ink"], [56, 40, 52], "Two-ply cashmere V-neck with a relaxed body and fine ribbing.", "100% cashmere", ["signature", "best-sellers"]],
    ],
    jackets: [
      ["Utility Field Jacket", 11990, ["olive"], [36, 10, 7], "A cotton canvas utility jacket with four flap pockets and a drawcord waist.", "100% cotton canvas", ["new-arrivals"]],
    ],
    denim: [
      ["High-Rise Straight Jean", 6990, ["sky", "indigo"], [12, 37, 39], "A high-rise straight jean in rigid cotton.", "100% cotton denim", ["essentials", "best-sellers"]],
    ],
    outerwear: [
      ["Belted Camel Trench", 26990, ["camel"], [71, 60, 7], "A double-breasted trench in cotton gabardine with a storm flap and leather-covered buckle.", "100% cotton gabardine", ["signature", "best-sellers"]],
      ["Long Wool Coat", 29990, ["ink"], [60, 71, 2], "A long, single-breasted coat in compact wool with military buttons.", "90% wool, 10% cashmere", ["seasonal", "limited-edition"]],
      ["Cocoon Wrap Coat", 24990, ["sky", "ink"], [7, 71, 60], "A soft cocoon coat with dropped shoulders and a tie belt.", "100% wool", ["new-arrivals"]],
      ["Burgundy Wool Coat", 25990, ["wine"], [2, 60, 71], "A straight coat in rich bordeaux wool, softly structured.", "100% wool", ["seasonal"]],
    ],
  },
  accessories: {
    bags: [
      ["The Atelier Top Handle", 38990, ["ink"], [95], "Structured calfskin top handle bag with a gold turn-lock and detachable strap.", "Calfskin leather, gold-tone brass", ["signature", "best-sellers"]],
      ["Petrol Flap Bag", 29990, ["teal"], [84], "A compact flap bag in smooth leather with a sculpted clasp.", "Calfskin leather", ["new-arrivals"]],
      ["Pleated Leather Tote", 24990, ["ink"], [96], "Soft pleated calfskin gathered into two rolled handles. Fits a laptop and a coat's worth of essentials.", "Calfskin leather", ["new-arrivals", "best-sellers"]],
      ["Sculpted Bucket Bag", 27990, ["ink"], [94], "A structured bucket bag with a drawn top, gold-tone hardware and a wide canvas strap.", "Calfskin leather, cotton canvas strap", ["signature", "seasonal"]],
      ["Nylon City Backpack", 14990, ["navy"], [20, 84, 85], "Recycled nylon backpack with leather trims and a padded laptop sleeve.", "Recycled nylon, leather trims", ["essentials"]],
    ],
    belts: [
      ["Classic Leather Belt", 5990, ["tan", "ink"], [26, 76], "A 35 mm belt in full-grain leather with a brushed brass buckle.", "Full-grain leather, brass", ["essentials", "best-sellers"]],
      ["Braided Belt", 6490, ["tan"], [76, 26], "Hand-braided leather belt with a slim buckle.", "Vegetable-tanned leather", ["seasonal"]],
    ],
    wallets: [
      ["Bifold Wallet", 6990, ["tan", "ink"], [25, 76, 77], "A slim bifold in pebbled leather with six card slots.", "Pebbled calfskin", ["essentials", "best-sellers"]],
      ["Long Zip Wallet", 9490, ["camel"], [77, 25, 76], "A zip-around wallet in smooth leather with a gold-tone pull.", "Calfskin leather", ["new-arrivals"]],
    ],
    sunglasses: [
      ["Acetate Square Sunglasses", 14990, ["ink"], [21, 22, 55], "Hand-polished acetate frames with polarised lenses.", "Italian acetate, polarised lenses", ["best-sellers"]],
      ["Round Metal Sunglasses", 13990, ["gold"], [22, 21, 45], "Lightweight gold-tone round frames with green lenses.", "Titanium, mineral glass lenses", ["signature"]],
      ["Oversized Cat-Eye", 15990, ["ink"], [55, 45, 22], "Oversized cat-eye frames for a bold silhouette.", "Italian acetate", ["new-arrivals", "seasonal"]],
    ],
    watches: [
      ["Maison Dress Watch", 54990, ["tan"], [23, 57], "A 38 mm dress watch with a sunray dial and leather strap.", "Stainless steel, sapphire crystal, calfskin strap", ["signature", "limited-edition"]],
      ["Minimal Black Dial", 42990, ["ink"], [57, 23], "A slim automatic with a matte black dial and leather strap.", "Stainless steel, sapphire crystal", ["new-arrivals"]],
    ],
    jewellery: [
      ["Sculpted Hoop Ear Stack", 8990, ["gold"], ["j-ear-stack"], "Chunky sculpted hoops with three crystal studs, designed to be worn together.", "18k gold vermeil on sterling silver, cubic zirconia", ["signature", "best-sellers"]],
      ["Stacking Ring Set", 11990, ["gold", "ink"], ["j-ring-stack"], "Seven fine rings, set with onyx and pavé, made to be layered across the hand.", "18k gold vermeil, onyx, cubic zirconia", ["new-arrivals"]],
      ["Amber Cocktail Rings", 14990, ["gold"], ["j-gold-hands"], "Faceted amber glass set in sculpted gold, with matching fine bangles.", "18k gold vermeil, faceted glass", ["seasonal", "limited-edition"]],
      ["Medallion Layer Set", 16990, ["gold"], ["j-coin-layers"], "A coin medallion toggle bracelet with two chains, finished by hand.", "18k gold vermeil on brass", ["signature"]],
      ["Paperclip Chain Necklace", 9990, ["gold"], ["j-paperclip-chain"], "Polished paperclip links with a sculpted pendant ring, 45 cm.", "18k gold vermeil on sterling silver", ["essentials", "best-sellers"]],
      ["Byzantine Link Bracelet", 12990, ["gold"], ["j-byzantine-bracelet"], "Interlocking Byzantine links with a hidden box clasp. For men, 21 cm.", "18k gold vermeil on sterling silver", ["new-arrivals"]],
      ["Cuban Chain Necklace", 15990, ["gold"], ["j-cuban-chain"], "A 7 mm Cuban curb chain, worn close at the collarbone. For men, 50 cm.", "18k gold vermeil on sterling silver", ["signature", "best-sellers"]],
      ["Onyx Signet Ring", 10990, ["gold", "ink"], ["j-onyx-signet"], "A fluted signet ring set with a polished black onyx table.", "18k gold vermeil, black onyx", ["essentials"]],
    ],
    scarves: [
      ["Silk Twill Scarf", 8990, ["teal"], [5], "A 90 cm silk twill square with hand-rolled edges.", "100% silk twill", ["signature"]],
    ],
  },
};

const LABELS: Record<string, string> = {
  "t-shirts": "T-shirts", shirts: "Shirts", "polo-shirts": "Polo shirts", overshirts: "Overshirts", jackets: "Jackets",
  trousers: "Trousers", denim: "Denim", knitwear: "Knitwear", sweatshirts: "Sweatshirts", outerwear: "Outerwear",
  tops: "Tops", dresses: "Dresses", blazers: "Blazers", skirts: "Skirts", bags: "Bags", belts: "Belts",
  wallets: "Wallets", sunglasses: "Sunglasses", watches: "Watches", scarves: "Scarves", jewellery: "Jewellery",
};

const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Deterministic pseudo-random so the catalogue is stable between reloads
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export const PRODUCTS: Product[] = (() => {
  const out: Product[] = [];
  let i = 0;
  // Every photograph belongs to one product only: primaries first, then unused alternates.
  const primaries = new Set<Photo>();
  for (const cats of Object.values(DATA)) for (const rows of Object.values(cats)) for (const r of rows) {
    if (primaries.has(r[3][0])) console.warn(`[catalogue] photo ${String(r[3][0])} is the primary of two products`);
    primaries.add(r[3][0]);
  }
  const used = new Set<Photo>(primaries);
  for (const [dept, cats] of Object.entries(DATA)) {
    for (const [category, rows] of Object.entries(cats)) {
      rows.forEach(([name, price, colours, photos, description, composition, tags = [], compareAt]) => {
        i++;
        const r = seeded(i);
        const acc = dept === "accessories";
        const sizes: Size[] = acc ? (category === "belts" ? ["S", "M", "L", "XL"] : ["One size"]) : APPAREL;
        const soldOut = acc ? [] : sizes.filter((_, k) => seeded(i * 7 + k) > 0.85);
        const stock = r > 0.93 ? 0 : Math.round(3 + seeded(i * 3) * 40);
        const days = Math.round(seeded(i * 5) * 120);
        const added = new Date(Date.UTC(2026, 11, 10) - days * 86400000).toISOString().slice(0, 10);
        const own = [photos[0], ...photos.slice(1).filter((ph) => !used.has(ph))];
        own.forEach((ph) => used.add(ph));
        const p: Product = {
          id: `p${i}`,
          sku: `NR-${dept.slice(0, 1).toUpperCase()}${category.slice(0, 2).toUpperCase()}-${String(1000 + i * 37).slice(-4)}`,
          slug: slugify(`${name}-${dept}`),
          name,
          dept: dept as Product["dept"],
          category,
          categoryLabel: LABELS[category],
          price,
          compareAt,
          colours: colours.map((c) => C[c]),
          sizes,
          soldOut,
          stock,
          photos: own,
          description,
          composition,
          care: careFor(category),
          fit: fitFor(category),
          model: acc
            ? undefined
            : { height: dept === "men" ? "188 cm / 6'2\"" : "177 cm / 5'10\"", wears: "M", fit: fitFor(category).split(".")[0] },
          collections: days < 30 && !tags.includes("new-arrivals") ? [...tags, "new-arrivals"] : tags,
          popularity: Math.round(seeded(i * 11) * 1000),
          sold: Math.round(seeded(i * 13) * 900),
          added,
        };
        out.push(p);
      });
    }
  }
  return out;
})();

export const productBySlug = (slug?: string) => PRODUCTS.find((p) => p.slug === slug);
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
