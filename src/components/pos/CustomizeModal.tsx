import { useState } from "react";
import { usePOS } from "@/context/POSContext";
import { formatPrice, formatMenuPrice, REMOVABLE_INGREDIENTS } from "@/data/products";
import type { Product, CartItem } from "@/types/pos";
import { ChevronLeft, Plus, Minus, Check } from "lucide-react";
import { ProductPhoto } from "./ProductPhoto";

interface CustomizeModalProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
}

export function CustomizeModal({ product, onBack, onAddToCart }: CustomizeModalProps) {
  const { flavors, extras } = usePOS();
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [typedPrice, setTypedPrice] = useState("");
  const [notes, setNotes] = useState("");

  const removable = product.ingredients ?? REMOVABLE_INGREDIENTS;
  const maxFlavors = product.maxFlavors ?? 1;

  const toggleFlavor = (id: string) => {
    setSelectedFlavors((prev) => {
      if (prev.includes(id)) return prev.filter((f) => f !== id);
      if (prev.length >= maxFlavors) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const toggleRemoved = (name: string) => {
    setRemoved((prev) => (prev.includes(name) ? prev.filter((r) => r !== name) : [...prev, name]));
  };

  const extrasTotal = extras
    .filter((e) => selectedExtras.includes(e.id))
    .reduce((sum, e) => sum + e.price, 0);

  // Without a flavor the kitchen would have to come back and ask
  const missingFlavor = Boolean(product.hasFlavors) && selectedFlavors.length === 0 && flavors.some((f) => f.available);
  const askPrice = product.price <= 0;
  const basePrice = askPrice ? Math.max(0, parseInt(typedPrice) || 0) : product.price;
  const unitPrice = basePrice + extrasTotal;
  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    const item: CartItem = {
      id: `${product.id}-${Date.now()}`,
      product: { ...product, price: basePrice },
      quantity,
      customization: {
        flavors: selectedFlavors,
        extras: selectedExtras,
        removedIngredients: removed,
        notes,
      },
      unitPrice,
      totalPrice,
    };
    onAddToCart(item);
  };

  return (
    <div className="flex flex-col h-full animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-3">
        <button
          onClick={onBack}
          aria-label="Volver al menú"
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-secondary text-secondary-foreground active:scale-95"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <ProductPhoto product={product} className="w-16 h-16 rounded-2xl flex-shrink-0" />
        <div>
          <h1 className="text-lg font-900 text-foreground">{product.name}</h1>
          <p className="text-sm text-primary font-700">{formatMenuPrice(product.price)}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-5">
        {askPrice && (
          <label className="block">
            <span className="block font-900 text-foreground text-base mb-2">Precio de venta</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={typedPrice}
              onChange={(e) => setTypedPrice(e.target.value)}
              placeholder="Ej: 4000"
              className="w-full rounded-xl border border-border bg-card px-3 py-3 text-lg font-800 focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
        )}

        {/* Flavors */}
        {product.hasFlavors && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-900 text-foreground text-base">
                Sabor{maxFlavors > 1 ? "es" : ""}
              </h2>
              <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                {selectedFlavors.length}/{maxFlavors}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {flavors.map((flavor) => {
                const selected = selectedFlavors.includes(flavor.id);
                return (
                  <button
                    key={flavor.id}
                    onClick={() => flavor.available && toggleFlavor(flavor.id)}
                    disabled={!flavor.available}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 border-2 transition-all duration-150 ${
                      !flavor.available
                        ? "opacity-40 grayscale-[0.5] border-muted bg-muted/20 cursor-not-allowed"
                        : selected
                        ? "border-primary bg-secondary active:scale-95"
                        : "border-border bg-card active:scale-95"
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full flex-shrink-0 border-2 border-white shadow-sm flex items-center justify-center"
                      style={{ background: flavor.color }}
                    >
                      {selected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </span>
                    <div className="flex flex-col items-start translate-y-[1px]">
                      <span className={`text-sm font-600 leading-tight ${selected ? "text-primary" : "text-foreground"}`}>
                        {flavor.name}
                      </span>
                      {!flavor.available && (
                        <span className="text-[10px] font-900 text-destructive uppercase tracking-tighter">AGOTADO</span>
                      )}
                    </div>
                  </button>

                );
              })}
            </div>
          </div>
        )}

        {/* Extras */}
        {product.categoryId !== "bebidas" && (
          <div>
            <h2 className="font-900 text-foreground text-base mb-2">Extras (opcionales)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {extras.map((extra) => {
                const selected = selectedExtras.includes(extra.id);
                return (
                  <button
                    key={extra.id}
                    onClick={() => toggleExtra(extra.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start rounded-xl px-3 py-2.5 border-2 text-left transition-colors active:scale-95 ${
                      selected ? "border-primary bg-primary/10" : "border-border bg-card"
                    }`}
                  >
                    <span className={`text-sm font-600 ${selected ? "text-foreground" : "text-foreground"}`}>
                      {extra.name}
                    </span>
                    <span className="text-sm font-700 text-muted-foreground">
                      +{formatPrice(extra.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Removed ingredients */}
        {removable.length > 0 && (
          <div>
            <h2 className="font-900 text-foreground text-base mb-2">Quitar ingredientes</h2>
            <div className="flex flex-wrap gap-2">
              {removable.map((name) => {
                const selected = removed.includes(name);
                return (
                  <button
                    key={name}
                    aria-pressed={selected}
                    onClick={() => toggleRemoved(name)}
                    className={`rounded-full px-3 py-2 text-sm font-700 border-2 transition-colors active:scale-95 ${
                      selected
                        ? "border-destructive bg-destructive/10 text-destructive"
                        : "border-border bg-card text-foreground"
                    }`}
                  >
                    Sin {name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <h2 className="font-900 text-foreground text-base mb-2">Notas (opcional)</h2>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej: con poca salsa, bien frío..."
            className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-muted-foreground"
            rows={2}
          />
        </div>
      </div>

      {/* Quantity and add button */}
      <div className="px-4 py-3 border-t border-border bg-card flex items-center gap-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Quitar uno"
            className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center active:scale-95"
          >
            <Minus className="w-5 h-5 text-secondary-foreground" />
          </button>
          <span aria-label="Cantidad" className="text-xl font-900 w-9 text-center text-foreground">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => q + 1)}
            aria-label="Agregar uno"
            className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center active:scale-95"
          >
            <Plus className="w-5 h-5 text-secondary-foreground" />
          </button>
        </div>
        <button
          onClick={handleAdd}
          disabled={basePrice <= 0 || missingFlavor}
          className="flex-1 rounded-xl px-4 py-2.5 min-h-14 flex flex-wrap items-center justify-center gap-x-3 bg-primary text-primary-foreground font-800 text-base leading-tight active:scale-95 transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{missingFlavor ? "Elige el sabor" : "Agregar al pedido"}</span>
          <span className="font-900">{formatPrice(totalPrice)}</span>
        </button>
      </div>
    </div>
  );
}
