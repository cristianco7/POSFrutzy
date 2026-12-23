import { useState } from "react";
import { usePOS } from "@/context/POSContext";
import { formatPrice } from "@/data/products";
import { Minus, Plus, Trash2, Send, ShoppingCart, X, ChevronDown } from "lucide-react";
import { ItemDetails } from "./ItemDetails";

interface OrderSummaryProps {
  /** Omitted when the summary is a fixed side panel instead of a drawer. */
  onClose?: () => void;
  onOrderPlaced: () => void;
}

export function OrderSummary({ onClose, onOrderPlaced }: OrderSummaryProps) {
  const { cart, cartTotal, removeFromCart, updateCartItemQuantity, placeOrder } = usePOS();
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);

  const [isPlacing, setIsPlacing] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [sendFailed, setSendFailed] = useState(false);

  const locations = [
    { id: "takeaway", label: "Para llevar" },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `mesa-${i + 1}`, label: `Mesa ${i + 1}` })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `barra-${i + 1}`, label: `Barra ${i + 1}` })),
  ];

  const handlePlaceOrder = async () => {
    if (cart.length === 0 || isPlacing || !selectedLocation) return;
    setIsPlacing(true);
    setSendFailed(false);
    const order = await placeOrder(selectedLocation, note || undefined);
    setIsPlacing(false);


    if (order) {
      setNote("");
      setShowNote(false);
      setSelectedLocation(null);
      onOrderPlaced();
    } else {
      setSendFailed(true);
    }
  };


  if (cart.length === 0) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-4 px-8 text-center">
        <ShoppingCart className="w-12 h-12 text-muted-foreground" />
        <p className="text-lg font-800 text-foreground">Pedido vacío</p>
        <p className="text-sm text-muted-foreground">Toca un producto del menú para empezar</p>
        {onClose && (
          <button
            onClick={onClose}
            className="mt-2 rounded-2xl bg-primary text-primary-foreground px-6 py-3 font-700 active:scale-95"
          >
            Ir al menú
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h1 className="text-xl font-900 text-foreground">Resumen del pedido</h1>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center active:scale-95"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-2 space-y-3">
        <div>
          <p className="text-xs font-900 text-muted-foreground uppercase mb-2 ml-1">¿Para dónde es?</p>
          <div className="grid grid-cols-4 gap-1.5">
            {locations.map((loc) => {
              const selected = selectedLocation === loc.label;
              return (
                <button
                  key={loc.id}
                  aria-pressed={selected}
                  onClick={() => setSelectedLocation(loc.label)}
                  className={`rounded-xl border-2 px-1 py-2 text-xs font-800 transition-colors active:scale-95 ${
                    loc.id === "takeaway" ? "col-span-4" : ""
                  } ${selected ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border"}`}
                >
                  {loc.label}
                </button>
              );
            })}
          </div>
        </div>

        {cart.map((item) => (
          <div key={item.id} className="bg-card rounded-2xl border border-border p-3 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="font-700 text-foreground text-sm leading-tight">{item.product.name}</p>
                <ItemDetails item={item} className="text-xs mt-0.5" />
              </div>
              <button
                onClick={() => removeFromCart(item.id)}
                aria-label={`Quitar ${item.product.name}`}
                className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center active:scale-95 flex-shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </button>
            </div>

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                  aria-label="Quitar uno"
                  className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center active:scale-95"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-800 w-5 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                  aria-label="Agregar uno"
                  className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-sm font-800 text-primary">{formatPrice(item.totalPrice)}</span>
            </div>
          </div>
        ))}

        {/* Note toggle */}
        <button
          onClick={() => setShowNote((v) => !v)}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground font-600 py-1"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${showNote ? "rotate-180" : ""}`} />
          Agregar nota al pedido
        </button>
        {showNote && (
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Instrucciones especiales para el pedido..."
            className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
            rows={2}
          />
        )}

      </div>


      {/* Total + Submit */}
      <div className="px-4 pb-6 pt-3 border-t border-border bg-background">
        <div className="flex items-center justify-between mb-3">
          <span className="text-base font-700 text-muted-foreground">Total</span>
          <span className="text-2xl font-900 text-foreground">{formatPrice(cartTotal)}</span>
        </div>
        {sendFailed && (
          <p role="alert" className="mb-3 rounded-xl bg-destructive/10 text-destructive px-3 py-2 text-sm font-700">
            No se pudo enviar el pedido. Revisa la conexión e inténtalo de nuevo.
          </p>
        )}
        <button
          onClick={handlePlaceOrder}
          disabled={isPlacing || !selectedLocation}
          className={`w-full rounded-2xl py-4 flex items-center justify-center gap-3 bg-primary text-primary-foreground font-800 text-base active:scale-95 transition-transform shadow-fab disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          <Send className="w-5 h-5" />
          {isPlacing ? "Enviando..." : selectedLocation ? "Enviar a cocina" : "Elige una ubicación"}
        </button>

      </div>
    </div>
  );
}
