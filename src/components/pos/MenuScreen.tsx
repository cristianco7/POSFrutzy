import { useState } from "react";
import { Search } from "lucide-react";
import { usePOS } from "@/context/POSContext";
import { formatMenuPrice } from "@/data/products";
import { searchProducts } from "@/lib/kitchen";
import type { Product } from "@/types/pos";
import { ProductPhoto } from "./ProductPhoto";

const ALL = "all";

interface MenuScreenProps {
  onSelectProduct: (product: Product) => void;
}

export function MenuScreen({ onSelectProduct }: MenuScreenProps) {
  const { categories, products, cart } = usePOS();
  const [categoryId, setCategoryId] = useState(ALL);
  const [query, setQuery] = useState("");

  const chips = [
    { id: ALL, name: "Todo", emoji: "🍨" },
    ...categories.filter((c) => products.some((p) => p.categoryId === c.id)),
  ];
  // A search covers the whole menu, whichever category is selected.
  const visible = query.trim()
    ? searchProducts(products, query)
    : products.filter((p) => categoryId === ALL || p.categoryId === categoryId);

  const countInCart = (id: string) =>
    cart.filter((i) => i.product.id === id).reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2 flex flex-col sm:flex-row sm:items-center gap-3">
        <h1 className="text-2xl font-900 text-foreground sm:flex-1">Tomar pedido</h1>
        <label className="relative sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            aria-label="Buscar producto"
            placeholder="Buscar producto..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </label>
      </div>

      <div className="flex gap-2 px-4 py-2 overflow-x-auto flex-shrink-0">
        {chips.map((chip) => {
          const active = !query.trim() && categoryId === chip.id;
          return (
            <button
              key={chip.id}
              aria-pressed={active}
              onClick={() => { setCategoryId(chip.id); setQuery(""); }}
              className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-800 border transition-colors active:scale-95 ${
                active ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border"
              }`}
            >
              <span aria-hidden="true">{chip.emoji}</span> {chip.name}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-24 lg:pb-4">
        {visible.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-12">No hay productos con ese nombre</p>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {visible.map((product) => {
            const soldOut = product.available === false;
            const count = countInCart(product.id);
            return (
              <button
                key={product.id}
                onClick={() => onSelectProduct(product)}
                disabled={soldOut}
                className="relative flex flex-col text-left rounded-2xl overflow-hidden bg-card border border-border shadow-card active:scale-95 transition-transform disabled:opacity-50"
              >
                <ProductPhoto product={product} className="w-full aspect-[4/3]" />
                {count > 0 && (
                  <span className="absolute top-2 right-2 min-w-7 h-7 px-1.5 rounded-full bg-primary text-primary-foreground text-sm font-900 flex items-center justify-center">
                    {count}
                  </span>
                )}
                <span className="p-3 flex-1 flex flex-col justify-between gap-1">
                  <span className="text-sm font-800 text-foreground leading-tight">{product.name}</span>
                  <span className="text-sm font-900 text-primary">
                    {soldOut ? "Agotado" : formatMenuPrice(product.price)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
