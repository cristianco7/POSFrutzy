import { KitchenView } from "@/components/pos/KitchenView";
import { POSProvider } from "@/context/POSContext";

export default function Kitchen() {
  return (
    <POSProvider>
      <main className="h-[100dvh] bg-background">
        <KitchenView standalone />
      </main>
    </POSProvider>
  );
}
