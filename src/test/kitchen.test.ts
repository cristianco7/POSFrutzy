import { existsSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/data/products";
import { getProductImage, PRODUCT_IDS_WITH_IMAGE } from "@/data/productImages";
import { elapsedMinutes, getUrgency, kitchenQueue, searchProducts } from "@/lib/kitchen";
import type { Order } from "@/types/pos";

const at = (minute: number) => new Date(2026, 0, 1, 12, minute);
const order = (id: string, status: Order["status"], minute: number): Order => ({
  id, status, orderNumber: 1, items: [], total: 0, location: "Mesa 1", createdAt: at(minute), updatedAt: at(minute),
});

describe("kitchen queue", () => {
  it("puts the oldest order first and drops completed ones", () => {
    const orders = [order("new", "pending", 9), order("done", "completed", 1), order("old", "pending", 2)];
    expect(kitchenQueue(orders, "pending").map((o) => o.id)).toEqual(["old", "new"]);
  });

  it("escalates urgency as the order waits", () => {
    expect(getUrgency(4)).toBe("ok");
    expect(getUrgency(5)).toBe("warning");
    expect(getUrgency(10)).toBe("late");
  });

  it("never reports negative time when device clocks differ", () => {
    expect(elapsedMinutes(at(5), at(3).getTime())).toBe(0);
    expect(elapsedMinutes(at(5), at(12).getTime())).toBe(7);
  });
});

describe("menu", () => {
  it("finds products ignoring accents and case", () => {
    expect(searchProducts(PRODUCTS, "LIMON").map((p) => p.name)).toEqual(["Limón"]);
    expect(searchProducts(PRODUCTS, "salpicon").map((p) => p.id)).toEqual(["p29"]);
  });

  it("maps photos only to real products and existing files", () => {
    const ids = PRODUCTS.map((p) => p.id);
    for (const id of PRODUCT_IDS_WITH_IMAGE) {
      expect(ids).toContain(id);
      expect(existsSync(path.join(process.cwd(), "public", getProductImage(id)!))).toBe(true);
    }
  });
});
