import type { Order, OrderStatus, Product } from "@/types/pos";

export const WARNING_MINUTES = 5;
export const LATE_MINUTES = 10;

export type Urgency = "ok" | "warning" | "late";

export function elapsedMinutes(since: Date, now: number): number {
  return Math.max(0, Math.floor((now - new Date(since).getTime()) / 60000));
}

export function getUrgency(minutes: number): Urgency {
  if (minutes >= LATE_MINUTES) return "late";
  if (minutes >= WARNING_MINUTES) return "warning";
  return "ok";
}

/** Orders in the given stages, oldest first, so nobody is skipped. */
export function kitchenQueue(orders: Order[], ...statuses: OrderStatus[]): Order[] {
  return orders
    .filter((o) => statuses.includes(o.status))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function searchProducts(products: Product[], query: string): Product[] {
  const term = normalize(query);
  return term ? products.filter((p) => normalize(p.name).includes(term)) : products;
}
