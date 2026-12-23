import { usePOS } from "@/context/POSContext";
import type { CartItem } from "@/types/pos";

interface ItemDetailsProps {
  item: CartItem;
  className?: string;
}

/** Flavors, extras, removed ingredients and notes of one ordered product. */
export function ItemDetails({ item, className = "text-xs" }: ItemDetailsProps) {
  const { flavors, extras } = usePOS();
  const { flavors: flavorIds, extras: extraIds, removedIngredients = [], notes } = item.customization;

  const names = (ids: string[], source: { id: string; name: string }[]) =>
    ids.map((id) => source.find((s) => s.id === id)?.name ?? id).join(", ");

  return (
    <div className={className}>
      {flavorIds.length > 0 && <p className="text-foreground font-700">🍦 {names(flavorIds, flavors)}</p>}
      {item.product.hasFlavors && flavorIds.length === 0 && (
        <p className="text-destructive font-700">⚠️ Sabor sin elegir</p>
      )}
      {extraIds.length > 0 && <p className="text-muted-foreground font-700">➕ {names(extraIds, extras)}</p>}
      {removedIngredients.length > 0 && (
        <p className="text-destructive font-800">🚫 {removedIngredients.map((r) => `Sin ${r}`).join(", ")}</p>
      )}
      {notes && <p className="text-primary font-700 italic">"{notes}"</p>}
    </div>
  );
}
