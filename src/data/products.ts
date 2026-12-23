import type { Category, Product, Flavor, Extra } from "@/types/pos";

export const CATEGORIES: Category[] = [
  { id: "especial-infantil", name: "Especial Infantil", emoji: "🧸", color: "hsl(320 80% 70%)" },
  { id: "waffles", name: "Waffles", emoji: "🧇", color: "hsl(38 95% 58%)" },
  { id: "malteadas", name: "Malteadas", emoji: "🥤", color: "hsl(280 65% 65%)" },
  { id: "granizados", name: "Granizados", emoji: "🧊", color: "hsl(195 80% 55%)" },
  { id: "bebidas", name: "Bebidas", emoji: "🍹", color: "hsl(145 60% 50%)" },
  { id: "conos", name: "Conos", emoji: "🍦", color: "hsl(350 72% 56%)" },
  { id: "canastas", name: "Canastas", emoji: "🧺", color: "hsl(25 90% 55%)" },
  { id: "ensaladas", name: "Ensaladas de Frutas", emoji: "🍓", color: "hsl(145 60% 45%)" },
  { id: "helados-especiales", name: "Helados Especiales", emoji: "🍨", color: "hsl(350 60% 50%)" },
  { id: "especiales-frutzy", name: "Especiales Frutzy", emoji: "🍧", color: "hsl(320 70% 55%)" },
];

export const PRODUCTS: Product[] = [
  // Especial Infantil
  { id: "p1", categoryId: "especial-infantil", name: "Gusa Split", price: 8000, hasFlavors: true, maxFlavors: 3, available: true, ingredients: ["Chantilly", "Gomitas", "Salsa de mora", "Pepitas"] },
  { id: "p2", categoryId: "especial-infantil", name: "Peppa Pig", price: 5000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Chantilly", "Masmelos", "Leche condensada", "Salsa de fresa", "Pepitas"] },
  { id: "p3", categoryId: "especial-infantil", name: "Abejita", price: 7000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Gomitas", "Galletas", "Salsas"] },
  { id: "p4", categoryId: "especial-infantil", name: "Payasito", price: 7000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Gomitas", "Pepitas", "Cono de galleta"] },
  { id: "p5", categoryId: "especial-infantil", name: "Canasta Osito", price: 7000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Gomitas", "Galletas", "Leche condensada"] },
  { id: "p6", categoryId: "especial-infantil", name: "Pollito", price: 7000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Fresas", "Gomitas"] },
  { id: "p42", categoryId: "especial-infantil", name: "Trensito del sabor", price: 8000, hasFlavors: true, maxFlavors: 3, available: true, ingredients: ["Chantilly", "Galletas", "Gomitas", "Salsa de chocolate"] },
  { id: "p43", categoryId: "especial-infantil", name: "Pulpo helado", price: 7000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Chispas", "Galleta", "Gusanitos"] },

  // Waffles
  { id: "p7", categoryId: "waffles", name: "Waffle con helado sencillo", price: 13000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Chantilly", "Frutas", "Leche condensada", "Salsa de chocolate"] },
  { id: "p8", categoryId: "waffles", name: "Waffle con helado doble", price: 15000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Frutas", "Leche condensada", "Salsa de chocolate"] },
  { id: "p44", categoryId: "waffles", name: "Donas con helado", price: 10000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Chantilly", "Fresas", "Chispas", "Salsa de chocolate"] },

  // Malteadas
  { id: "p9", categoryId: "malteadas", name: "Malteada sencilla", price: 8000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Chantilly", "Salsa de chocolate", "Leche condensada"] },
  { id: "p45", categoryId: "malteadas", name: "Malteada Oreo", price: 12000, hasFlavors: false, available: true, ingredients: ["Chantilly", "Galleta Oreo", "Salsa de chocolate", "Chispas de chocolate"] },
  { id: "p46", categoryId: "malteadas", name: "Brownitella", price: 15000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Brownie", "Salsa de chocolate"] },
  { id: "p47", categoryId: "malteadas", name: "Fiesty Helado", price: 15000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Brownie", "Leche condensada", "Grageas", "Cono de galleta"] },

  // Granizados
  { id: "p10", categoryId: "granizados", name: "Limón", price: 6000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p11", categoryId: "granizados", name: "Maracuyá", price: 6000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p12", categoryId: "granizados", name: "Cereza", price: 6000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p13", categoryId: "granizados", name: "Fresa", price: 6000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p48", categoryId: "granizados", name: "Mora Fresh", price: 6000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p49", categoryId: "granizados", name: "Lulada", price: 6000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p50", categoryId: "granizados", name: "Milo frío", price: 6000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p51", categoryId: "granizados", name: "Michelada de frutas (Ginger)", price: 8000, hasFlavors: false, available: true, ingredients: [] },

  // Bebidas (price 0: asked when selling, until Admin sets one)
  { id: "p52", categoryId: "bebidas", name: "Agua pequeña 300 ml", price: 0, hasFlavors: false, available: true, ingredients: [] },
  { id: "p53", categoryId: "bebidas", name: "Agua grande 600 ml", price: 0, hasFlavors: false, available: true, ingredients: [] },
  { id: "p54", categoryId: "bebidas", name: "Speed Max", price: 0, hasFlavors: false, available: true, ingredients: [] },
  { id: "p55", categoryId: "bebidas", name: "Cola y Pola", price: 0, hasFlavors: false, available: true, ingredients: [] },
  { id: "p56", categoryId: "bebidas", name: "Coca-Cola 400 ml", price: 0, hasFlavors: false, available: true, ingredients: [] },
  { id: "p57", categoryId: "bebidas", name: "Postobón 400 ml", price: 0, hasFlavors: false, available: true, ingredients: [] },
  { id: "p58", categoryId: "bebidas", name: "Jugo Hit 500 ml", price: 0, hasFlavors: false, available: true, ingredients: [] },

  // Conos
  { id: "p14", categoryId: "conos", name: "Cono 1 sabor", price: 3000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: [] },
  { id: "p15", categoryId: "conos", name: "Cono 2 sabores", price: 6000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: [] },
  { id: "p16", categoryId: "conos", name: "Cono 3 sabores", price: 8000, hasFlavors: true, maxFlavors: 3, available: true, ingredients: [] },

  // Canastas
  { id: "p17", categoryId: "canastas", name: "Canasta 3 sabores", price: 8000, hasFlavors: true, maxFlavors: 3, available: true, ingredients: [] },
  { id: "p18", categoryId: "canastas", name: "Canasta fruta + 1 helado", price: 9000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Frutas"] },

  // Ensaladas de Frutas
  { id: "p19", categoryId: "ensaladas", name: "Ensalada de frutas pequeña", price: 11000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Chantilly", "Frutas", "Queso", "Granola"] },
  { id: "p20", categoryId: "ensaladas", name: "Ensalada de frutas mediana", price: 13000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Frutas", "Queso", "Granola"] },
  { id: "p21", categoryId: "ensaladas", name: "Ensalada de frutas grande", price: 16000, hasFlavors: true, maxFlavors: 3, available: true, ingredients: ["Chantilly", "Frutas", "Queso", "Granola"] },

  // Helados Especiales
  { id: "p22", categoryId: "helados-especiales", name: "Brownie con helado", price: 8000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Chantilly", "Brownie", "Fresas", "Leche condensada", "Chocolate"] },
  { id: "p23", categoryId: "helados-especiales", name: "Choco Helado", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Brownie", "Galleta", "Chocolatina", "Leche condensada", "Salsa de chocolate"] },
  { id: "p24", categoryId: "helados-especiales", name: "Chocolocura", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Galleta Cocosette", "Leche condensada", "Salsa de chocolate"] },
  { id: "p25", categoryId: "helados-especiales", name: "Copa Oreo", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Galleta Oreo", "Cerezas", "Leche condensada", "Salsa de chocolate"] },
  { id: "p26", categoryId: "helados-especiales", name: "Copa Minichips", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Fresas", "Galleta Minichips", "Salsa de chocolate", "Leche condensada"] },
  { id: "p27", categoryId: "helados-especiales", name: "Banana Split", price: 12000, hasFlavors: true, maxFlavors: 3, available: true, ingredients: ["Chantilly", "Banana", "Frutas", "Granola", "Leche condensada", "Salsa de chocolate"] },
  { id: "p28", categoryId: "helados-especiales", name: "Banana Royal", price: 12000, hasFlavors: true, maxFlavors: 3, available: true, ingredients: ["Chantilly", "Banano", "Fresas", "Leche condensada", "Salsa de chocolate"] },
  { id: "p29", categoryId: "helados-especiales", name: "Salpicón con helado", price: 12000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: [] },
  { id: "p30", categoryId: "helados-especiales", name: "Fresas con crema", price: 8000, hasFlavors: false, available: true, ingredients: [] },
  { id: "p38", categoryId: "helados-especiales", name: "Deliqueso", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Queso", "Leche condensada", "Salsa de chocolate"] },
  { id: "p39", categoryId: "helados-especiales", name: "Parfait", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Frutas", "Granola", "Leche condensada"] },
  { id: "p40", categoryId: "helados-especiales", name: "Tentación", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Durazno", "Salsa de chocolate", "Leche condensada"] },
  { id: "p41", categoryId: "helados-especiales", name: "Maracumix", price: 12000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Chantilly", "Mango", "Maracuyá", "Leche condensada"] },

  // Especiales Frutzy
  { id: "p31", categoryId: "especiales-frutzy", name: "Copa Brownie", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Brownie", "Fresas", "Leche condensada", "Salsa de chocolate"] },
  { id: "p32", categoryId: "especiales-frutzy", name: "Copa Frutzy", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Queso", "Durazno", "Fresas", "Barquillos", "Leche condensada"] },
  { id: "p33", categoryId: "especiales-frutzy", name: "Copa Chocorramo", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Chocorramo", "Salsa de chocolate"] },
  { id: "p34", categoryId: "especiales-frutzy", name: "Cóctel de frutas", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Frutas", "Leche condensada", "Salsa de chocolate"] },
  { id: "p35", categoryId: "especiales-frutzy", name: "Oblea con fruta y helado", price: 12000, hasFlavors: true, maxFlavors: 1, available: true, ingredients: ["Arequipe", "Chantilly", "Frutas", "Queso", "Leche condensada"] },
  { id: "p36", categoryId: "especiales-frutzy", name: "Copa de fresas", price: 12000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Fresas", "Salsa de chocolate", "Leche condensada", "Barquillos"] },
  { id: "p37", categoryId: "especiales-frutzy", name: "Copa Popetas", price: 10000, hasFlavors: true, maxFlavors: 2, available: true, ingredients: ["Chantilly", "Popetas", "Leche condensada"] },
];

export const FLAVORS: Flavor[] = [
  { id: "vanilla", name: "Vainilla", color: "hsl(42 100% 72%)", available: true },
  { id: "chocolate", name: "Chocolate", color: "hsl(20 60% 40%)", available: true },
  { id: "strawberry", name: "Fresa", color: "hsl(350 75% 65%)", available: true },
  { id: "mango", name: "Mango", color: "hsl(38 95% 58%)", available: true },
  { id: "oreo", name: "Oreo", color: "hsl(0 0% 25%)", available: true },
];


export const EXTRAS: Extra[] = [
  { id: "queso", name: "Queso", price: 2000 },
  { id: "granola", name: "Granola", price: 2000 },
  { id: "helado-extra", name: "Helado extra", price: 2000 },
  { id: "chantilly", name: "Chantilly extra", price: 1000 },
  { id: "salsa", name: "Salsa extra", price: 1000 },
];

// Used for products created in Admin, which have no ingredient list of their own.
export const REMOVABLE_INGREDIENTS = [
  "Chantilly",
  "Salsa",
  "Granola",
  "Frutas",
  "Sprinkles",
  "Cerezas",
];

/** Price as shown in the menu. Products saved with price 0 have no fixed price. */
export function formatMenuPrice(price: number): string {
  return price > 0 ? formatPrice(price) : "Precio al vender";
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}
