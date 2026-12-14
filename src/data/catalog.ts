import type { Photo } from "./images";

export type DeptId = "men" | "women" | "accessories" | "collections";

export interface Category {
  id: string;
  label: string;
}

export interface Department {
  id: DeptId;
  label: string;
  intro: string;
  cover: Photo;
  feature: { photo: Photo; title: string; to: string }[];
  categories: Category[];
}

export const DEPARTMENTS: Department[] = [
  {
    id: "men",
    label: "Men",
    intro: "Tailoring with ease, knitwear with weight, and shirts cut to be worn for years.",
    cover: 16,
    feature: [
      { photo: "m-leather-jacket", title: "The leather jacket", to: "/shop/men/jackets" },
      { photo: 66, title: "Evening tailoring", to: "/shop/men/jackets" },
    ],
    categories: [
      { id: "t-shirts", label: "T-shirts" },
      { id: "shirts", label: "Shirts" },
      { id: "polo-shirts", label: "Polo shirts" },
      { id: "overshirts", label: "Overshirts" },
      { id: "jackets", label: "Jackets" },
      { id: "trousers", label: "Trousers" },
      { id: "denim", label: "Denim" },
      { id: "knitwear", label: "Knitwear" },
      { id: "blazers", label: "Blazers" },
      { id: "sweatshirts", label: "Sweatshirts" },
      { id: "outerwear", label: "Outerwear" },
    ],
  },
  {
    id: "women",
    label: "Women",
    intro: "Fluid dresses, precise shirting and coats that hold their line from first wear.",
    cover: 69,
    feature: [
      { photo: 71, title: "The camel trench", to: "/shop/women/outerwear" },
      { photo: 72, title: "Evening dresses", to: "/shop/women/dresses" },
    ],
    categories: [
      { id: "tops", label: "Tops" },
      { id: "shirts", label: "Shirts" },
      { id: "dresses", label: "Dresses" },
      { id: "blazers", label: "Blazers" },
      { id: "trousers", label: "Trousers" },
      { id: "skirts", label: "Skirts" },
      { id: "knitwear", label: "Knitwear" },
      { id: "jackets", label: "Jackets" },
      { id: "denim", label: "Denim" },
      { id: "outerwear", label: "Outerwear" },
    ],
  },
  {
    id: "accessories",
    label: "Accessories",
    intro: "Vegetable-tanned leather, hand-finished hardware and quiet watches.",
    cover: 84,
    feature: [
      { photo: 96, title: "The leather tote", to: "/shop/accessories/bags" },
      { photo: 23, title: "Watches", to: "/shop/accessories/watches" },
    ],
    categories: [
      { id: "bags", label: "Bags" },
      { id: "belts", label: "Belts" },
      { id: "wallets", label: "Wallets" },
      { id: "sunglasses", label: "Sunglasses" },
      { id: "watches", label: "Watches" },
      { id: "scarves", label: "Scarves" },
      { id: "jewellery", label: "Jewellery" },
    ],
  },
  {
    id: "collections",
    label: "Collections",
    intro: "Edits of the house, from the essentials we never retire to pieces made once.",
    cover: 60,
    feature: [
      { photo: 60, title: "Autumn / Winter 2027", to: "/shop/collections/seasonal" },
      { photo: 47, title: "Limited edition", to: "/shop/collections/limited-edition" },
    ],
    categories: [
      { id: "new-arrivals", label: "New arrivals" },
      { id: "best-sellers", label: "Best sellers" },
      { id: "essentials", label: "Essentials" },
      { id: "signature", label: "Signature collection" },
      { id: "seasonal", label: "Seasonal collection" },
      { id: "limited-edition", label: "Limited edition" },
    ],
  },
];

export const deptById = (id?: string) => DEPARTMENTS.find((d) => d.id === id);
