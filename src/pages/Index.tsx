import { useEffect, useState } from "react";
import { POSProvider } from "@/context/POSContext";
import { MenuScreen } from "@/components/pos/MenuScreen";
import { OrderSummary } from "@/components/pos/OrderSummary";
import { CustomizeModal } from "@/components/pos/CustomizeModal";
import { ActiveOrders } from "@/components/pos/ActiveOrders";
import { KitchenView } from "@/components/pos/KitchenView";
import { DailySummary } from "@/components/pos/DailySummary";
import { AdminGate } from "@/components/pos/AdminGate";
import { RolePicker } from "@/components/pos/RolePicker";
import { CartFab, CartDrawer } from "@/components/pos/CartDrawer";
import type { Product, CartItem } from "@/types/pos";
import { usePOS } from "@/context/POSContext";
import { useDeviceRole, type DeviceRole } from "@/hooks/use-device-role";
import { IceCream2, ShoppingBag, ChefHat, BarChart3, CheckCircle2, Settings, Users } from "lucide-react";

type Tab = "pos" | "orders" | "kitchen" | "summary" | "admin";

const NAV_TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "pos", label: "Tomar", icon: IceCream2 },
  { id: "orders", label: "Pedidos", icon: ShoppingBag },
  { id: "kitchen", label: "Cocina", icon: ChefHat },
  { id: "summary", label: "Resumen", icon: BarChart3 },
  { id: "admin", label: "Admin", icon: Settings },
];

const WAITER_TABS: Tab[] = ["pos", "orders"];

function POSTab() {
  const { addToCart } = usePOS();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => setSent(false), 4000);
    return () => clearTimeout(timer);
  }, [sent]);

  const handleOrderPlaced = () => {
    setSelectedProduct(null);
    setCartOpen(false);
    setSent(true);
  };

  const handleAddToCart = (item: CartItem) => {
    addToCart(item);
    setSelectedProduct(null);
  };

  return (
    <div className="h-full flex">
      <div className="relative flex-1 min-w-0 overflow-hidden">
        {/* Stays mounted so the search, category and scroll position survive */}
        <div className={`h-full ${selectedProduct ? "invisible" : ""}`}>
          <MenuScreen onSelectProduct={setSelectedProduct} />
        </div>
        {selectedProduct && (
          <div className="absolute inset-0 bg-background">
            <CustomizeModal
              key={selectedProduct.id}
              product={selectedProduct}
              onBack={() => setSelectedProduct(null)}
              onAddToCart={handleAddToCart}
            />
          </div>
        )}
      </div>

      <aside aria-label="Pedido actual" className="hidden lg:block w-[360px] flex-shrink-0 border-l border-border bg-background">
        <OrderSummary onOrderPlaced={handleOrderPlaced} />
      </aside>

      {!selectedProduct && <CartFab onOpen={() => setCartOpen(true)} />}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onOrderPlaced={handleOrderPlaced} />

      {sent && (
        <p
          role="status"
          className="absolute top-4 inset-x-4 mx-auto max-w-md z-50 rounded-2xl bg-success text-success-foreground px-5 py-4 text-xl font-900 flex items-center justify-center gap-3 shadow-fab"
        >
          <CheckCircle2 className="w-7 h-7 flex-shrink-0" /> Pedido enviado a cocina
        </p>
      )}
    </div>
  );
}

interface AppShellProps {
  role: DeviceRole;
  onChangeRole: () => void;
}

function AppShell({ role, onChangeRole }: AppShellProps) {
  const [tab, setTab] = useState<Tab>("pos");
  const { cartCount, orders } = usePOS();
  const pendingCount = orders.filter((o) => o.status === "pending" || o.status === "preparing").length;
  const tabs = role === "waiter" ? NAV_TABS.filter((t) => WAITER_TABS.includes(t.id)) : NAV_TABS;

  if (role === "kitchen") {
    return (
      <main className="h-[100dvh] bg-background">
        <KitchenView onExit={onChangeRole} />
      </main>
    );
  }

  return (
    <div className="flex flex-col md:flex-row-reverse h-[100dvh] bg-background overflow-hidden">

      {/* Content area */}
      <div className="flex-1 min-w-0 min-h-0 overflow-hidden relative">
        {tab === "pos" && <POSTab />}
        {tab === "orders" && <div className="h-full max-w-6xl mx-auto"><ActiveOrders /></div>}
        {tab === "kitchen" && <KitchenView />}
        {tab === "summary" && <div className="h-full max-w-6xl mx-auto"><DailySummary /></div>}
        {tab === "admin" && <div className="h-full max-w-6xl mx-auto"><AdminGate /></div>}
      </div>

      {/* Bottom navigation on phones, side rail on tablets and computers */}
      <nav className="flex-shrink-0 bg-nav px-2 py-1.5 md:py-4 pb-safe md:w-28">
        <img src="/logo.webp" alt="Frutzy Heladería" className="hidden md:block w-20 h-20 mx-auto mb-4" />
        <div className="flex md:flex-col gap-1">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = tab === id;
            const badge = id === "orders" || id === "kitchen" ? pendingCount : 0;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex-1 md:flex-none flex flex-col items-center gap-1 rounded-xl py-2 md:py-3 transition-colors ${
                  isActive ? "tab-active" : "tab-inactive"
                }`}
              >
                <span className="relative">
                  <Icon className="w-6 h-6" />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-3 min-w-5 h-5 px-1 bg-accent text-accent-foreground rounded-full text-xs font-900 flex items-center justify-center">
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </span>
                <span className="text-xs font-800">{label}</span>
              </button>
            );
          })}
          <button
            onClick={onChangeRole}
            className="flex-1 md:flex-none flex flex-col items-center gap-1 rounded-xl py-2 md:py-3 tab-inactive"
          >
            <Users className="w-6 h-6" />
            <span className="text-xs font-800">Cambiar</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default function Index() {
  const { role, choose, clear } = useDeviceRole();
  if (!role) return <RolePicker onChoose={choose} />;

  return (
    <POSProvider>
      <AppShell role={role} onChangeRole={clear} />
    </POSProvider>
  );
}
