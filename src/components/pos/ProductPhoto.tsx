import { usePOS } from "@/context/POSContext";
import { getProductImage } from "@/data/productImages";
import type { Product } from "@/types/pos";

interface ProductPhotoProps {
  product: Product;
  className?: string;
}

/** Product photo, or the category emoji when there is no photo yet. */
export function ProductPhoto({ product, className = "" }: ProductPhotoProps) {
  const { categories } = usePOS();
  const image = getProductImage(product.id);

  if (image) {
    return <img src={image} alt="" loading="lazy" className={`object-cover bg-muted ${className}`} />;
  }

  const category = categories.find((c) => c.id === product.categoryId);
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center text-4xl bg-secondary ${className}`}
    >
      {category?.emoji ?? "🍨"}
    </div>
  );
}
