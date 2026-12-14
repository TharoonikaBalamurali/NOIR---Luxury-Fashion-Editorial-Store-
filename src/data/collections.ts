import type { Photo } from "./images";
import { PRODUCTS, type Product } from "./products";

export interface Campaign {
  id: string;
  season: string;
  title: string;
  accent: string;
  tagline: string;
  story: string[];
  hero: { photo: Photo; alt: string };
  gallery: { photo: Photo; alt: string; caption: string }[];
  products: () => Product[];
  shopTo: string;
}

const bySlug = (...slugs: string[]) => () => slugs.map((s) => PRODUCTS.find((p) => p.slug === s)).filter(Boolean) as Product[];
const byTag = (tag: Product["collections"][number]) => () => PRODUCTS.filter((p) => p.collections.includes(tag));

export const CAMPAIGNS: Campaign[] = [
  {
    id: "the-quiet-hour",
    season: "Autumn / Winter 2027",
    title: "The Quiet",
    accent: "Hour",
    tagline: "Long coats, wide brims and black wool for the coldest months.",
    story: [
      "Shot in the last light of a Bombay winter, the season is about what happens after the party: long coats over silk, wool that holds warmth, and colour reserved for the evening — bordeaux, rouge, cognac.",
      "Double-faced wool is left unlined so it drapes rather than hangs. Knitwear is heavier, cut close at the wrist. Everything is made to be worn for twenty winters, not one.",
    ],
    hero: { photo: 60, alt: "Model in a long black wool coat and wide-brimmed hat against a white wall" },
    gallery: [
      { photo: "m-grey-peacoat", alt: "Man in a charcoal double-breasted peacoat and dark glasses", caption: "Charcoal Wool Peacoat" },
      { photo: 2, alt: "Woman in a burgundy wool coat and dark sunglasses", caption: "Burgundy Wool Coat" },
      { photo: 51, alt: "Man in a chunky shawl-collar cardigan", caption: "Shawl Collar Cardigan" },
    ],
    products: byTag("seasonal"),
    shopTo: "/shop/collections/seasonal",
  },
  {
    id: "the-evening-edit",
    season: "Evening",
    title: "The Evening",
    accent: "Edit",
    tagline: "Silk crêpe, sculpted shoulders and a single gold earring.",
    story: [
      "Evening at NOIR begins with the cloth: heavy silk crêpe that falls in a straight column, sand-washed silk for shirts that feel like skin, and wool tailoring pressed to a knife edge.",
      "Pieces are cut to move — a train that sweeps, a bodice that holds — and finished by hand so nothing interrupts the line.",
    ],
    hero: { photo: 72, alt: "Woman in a floor-length rouge silk gown" },
    gallery: [
      { photo: 98, alt: "Woman in a pale satin column dress and long black gloves", caption: "The satin column" },
      { photo: 66, alt: "Man in a navy suit adjusting his jacket", caption: "Single-Breasted Blazer" },
      { photo: 63, alt: "Man in a black silk shirt and sunglasses", caption: "Evening Silk Shirt" },
    ],
    products: bySlug("silk-column-gown-women", "off-shoulder-midi-dress-women", "draped-silk-camisole-women", "satin-midi-skirt-women", "evening-silk-shirt-men", "single-breasted-blazer-men", "prince-of-wales-suit-jacket-men", "the-atelier-top-handle-accessories", "maison-dress-watch-accessories", "washed-silk-shirt-women"),
    shopTo: "/shop/women/dresses",
  },
  {
    id: "riviera",
    season: "Spring / Summer 2027 — Pre-collection",
    title: "Riviera",
    accent: "Noon",
    tagline: "Washed linen, straw brims and dark lenses for long lunches by the sea.",
    story: [
      "The pre-collection for spring trades wool for Irish linen and cotton crêpe, and black for ivory, sand and a sun-faded blue.",
      "Shirts are cut open at the collar, dresses tier to the ankle, and everything is light enough to fold into a weekend bag.",
    ],
    hero: { photo: 69, alt: "Woman in a fitted grey dress and wide sun hat under palm trees" },
    gallery: [
      { photo: 73, alt: "Woman in a white off-shoulder dress on stairs", caption: "Linen Sundress" },
      { photo: 68, alt: "Man in an open white shirt and sunglasses", caption: "Linen Camp Shirt" },
      { photo: 22, alt: "Round gold-framed sunglasses", caption: "Round Metal Sunglasses" },
    ],
    products: bySlug("linen-camp-shirt-men", "gold-lame-slip-dress-women", "linen-sundress-women", "floral-wrap-dress-women", "fringed-cotton-knit-women", "fitted-knit-dress-women", "round-metal-sunglasses-accessories", "oversized-cat-eye-accessories", "sculpted-hoop-ear-stack-accessories"),
    shopTo: "/shop/collections/new-arrivals",
  },
  {
    id: "signature",
    season: "The house",
    title: "Signature",
    accent: "Collection",
    tagline: "The trench, the column gown, the Atelier bag — pieces that define NOIR.",
    story: [
      "Some pieces are never retired. They are refined each season — a tighter buttonhole, a softer lining — but their silhouette stays exactly where it is.",
      "The Signature collection gathers them in one place: the belted camel trench, the half-canvassed blazer, the cashmere crewneck and the calfskin Atelier bag.",
    ],
    hero: { photo: 71, alt: "Woman walking in a belted camel trench coat" },
    gallery: [
      { photo: 95, alt: "Black top-handle bag casting a long shadow in late sun", caption: "The Atelier Top Handle" },
      { photo: 101, alt: "Woman in an ivory suit, caught mid-turn", caption: "Piped Crêpe Suit Blazer" },
      { photo: 99, alt: "Woman in a long wool coat in low, directional light", caption: "Long Wool Coat" },
    ],
    products: byTag("signature"),
    shopTo: "/shop/collections/signature",
  },
  {
    id: "essentials",
    season: "Always in store",
    title: "The",
    accent: "Essentials",
    tagline: "The foundation of the NOIR wardrobe. Never retired, quietly improved.",
    story: [
      "A heavyweight tee, a poplin shirt, a straight selvedge jean. Essentials are the pieces you reach for without thinking — so we think about them a great deal.",
      "Each is made from the best version of its cloth we can find, and tested through a year of wear before it joins the collection.",
    ],
    hero: { photo: 1, alt: "Neutral knits and shirts hanging on a white rail" },
    gallery: [
      { photo: 97, alt: "Woman in grey tailoring, hand in pocket", caption: "The grey tailoring" },
      { photo: 100, alt: "Woman in an oversized wool shirt-jacket and dark glasses", caption: "Wool Flannel Overshirt" },
      { photo: 102, alt: "Woman in a black dress, hands clasped", caption: "The black dress" },
    ],
    products: byTag("essentials"),
    shopTo: "/shop/collections/essentials",
  },
  {
    id: "limited-edition",
    season: "Numbered runs",
    title: "Limited",
    accent: "Edition",
    tagline: "Made once, in runs of forty. When they are gone, they are gone.",
    story: [
      "Limited pieces begin with a cloth we can only buy in small quantity — a bolt of silk crêpe, a single lambskin lot — and end when it runs out.",
      "Each is numbered by hand inside the lining. We do not remake them.",
    ],
    hero: { photo: 49, alt: "Man in a black leather jacket sitting on a ledge" },
    gallery: [
      { photo: 72, alt: "Woman in a rouge silk gown", caption: "Silk Column Gown" },
      { photo: 23, alt: "Hand holding a leather-strap dress watch", caption: "Maison Dress Watch" },
      { photo: 60, alt: "Model in a long black coat", caption: "Long Wool Coat" },
    ],
    products: byTag("limited-edition"),
    shopTo: "/shop/collections/limited-edition",
  },
];

export const campaignById = (id?: string) => CAMPAIGNS.find((c) => c.id === id);
