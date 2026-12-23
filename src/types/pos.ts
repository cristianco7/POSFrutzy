export type OrderStatus = "pending" | "preparing" | "completed";

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface Extra {
  id: string;
  name: string;
  price: number;
}

export interface Flavor {
  id: string;
  name: string;
  color: string;
  available: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  /** 0 means no fixed price: it is asked when selling. */
  price: number;
  hasFlavors?: boolean;
  maxFlavors?: number;
  /** What the customer can ask to leave out. */
  ingredients?: string[];
  available?: boolean;
}

/** A product or extra changed in Admin. It overrides the built-in menu. */
export interface CatalogRow {
  kind: "product" | "extra";
  id: string;
  data: Product | Extra;
  deleted: boolean;
}

export interface CartItemCustomization {
  flavors: string[];
  extras: string[];
  removedIngredients: string[];
  notes: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  customization: CartItemCustomization;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: number;
  items: CartItem[];
  status: OrderStatus;
  total: number;
  location: string;
  createdAt: Date;
  updatedAt: Date;
  customerNote?: string;
  archived_date?: Date;
}

