import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS } from "@/data/products";

const find = (name: string) => PRODUCTS.find((p) => p.name === name);

describe("printed menu", () => {
  // name, price, scoops (0 = no flavor choice)
  it.each([
    ["Trensito del sabor", 8000, 3],
    ["Pulpo helado", 7000, 2],
    ["Payasito", 7000, 2],
    ["Pollito", 7000, 2],
    ["Waffle con helado sencillo", 13000, 1],
    ["Waffle con helado doble", 15000, 2],
    ["Donas con helado", 10000, 1],
    ["Malteada Oreo", 12000, 0],
    ["Brownitella", 15000, 2],
    ["Fiesty Helado", 15000, 2],
    ["Mora Fresh", 6000, 0],
    ["Lulada", 6000, 0],
    ["Milo frío", 6000, 0],
    ["Michelada de frutas (Ginger)", 8000, 0],
    ["Ensalada de frutas mediana", 13000, 2],
    ["Ensalada de frutas grande", 16000, 3],
    ["Banana Split", 12000, 3],
    ["Banana Royal", 12000, 3],
    ["Copa Chocorramo", 12000, 2],
    ["Copa Popetas", 10000, 2],
    ["Copa de fresas", 12000, 2],
    ["Maracumix", 12000, 1],
  ])("%s costs %i with %i scoops", (name, price, scoops) => {
    const product = find(name);
    expect(product?.price).toBe(price);
    expect(product?.hasFlavors ? product.maxFlavors : 0).toBe(scoops);
  });

  it("has unique ids and only known categories", () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
    const ids = CATEGORIES.map((c) => c.id);
    expect(PRODUCTS.filter((p) => !ids.includes(p.categoryId))).toEqual([]);
  });

  it("lists the ingredients that can be removed from each product", () => {
    expect(find("Deliqueso")?.ingredients).toEqual(["Chantilly", "Queso", "Leche condensada", "Salsa de chocolate"]);
    expect(find("Cono 1 sabor")?.ingredients).toEqual([]);
  });
});
