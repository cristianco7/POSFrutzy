import { useState } from "react";
import { usePOS } from "@/context/POSContext";
import { formatPrice } from "@/data/products";
import type { Order, OrderStatus } from "@/types/pos";
import { ChefHat, CheckCircle2, Circle } from "lucide-react";
import { ItemDetails } from "./ItemDetails";

const STATUS_CONFIG: Record<OrderStatus, { label: string; icon: React.ElementType; badgeClass: string }> = {
  pending: { label: "Pendiente", icon: Circle, badgeClass: "order-badge-pending" },
  preparing: { label: "Preparando", icon: ChefHat, badgeClass: "order-badge-preparing" },
  completed: { label: "Listo", icon: CheckCircle2, badgeClass: "order-badge-completed" },
};

function OrderCard({ order }: { order: Order }) {
  const { updateOrderStatus } = usePOS();
  const cfg = STATUS_CONFIG[order.status];
  const Icon = cfg.icon;
  const time = order.createdAt.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });

  return (
    <article className="bg-card rounded-2xl border border-border shadow-card p-4 flex flex-col gap-3">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-900 text-foreground leading-tight">{order.location}</h2>
          <p className="text-sm text-muted-foreground">#{order.orderNumber} · {time}</p>
        </div>
        <span className={`${cfg.badgeClass} flex items-center gap-1 whitespace-nowrap`}>
          <Icon className="w-3.5 h-3.5" /> {cfg.label}
        </span>
      </header>

      <ul className="space-y-2 flex-1">
        {order.items.map((item, idx) => (
          <li key={idx} className="flex justify-between gap-3 text-sm">
            <div className="min-w-0">
              <p className="font-800 text-foreground">{item.quantity}× {item.product.name}</p>
              <ItemDetails item={item} />
            </div>
            <span className="font-700 text-foreground flex-shrink-0">{formatPrice(item.totalPrice)}</span>
          </li>
        ))}
      </ul>
      {order.customerNote && (
        <p className="text-sm text-foreground bg-muted rounded-lg px-3 py-2">📝 {order.customerNote}</p>
      )}

      <footer className="border-t border-border pt-3 space-y-3">
        <p className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Total</span>
          <span className="text-xl font-900 text-foreground">{formatPrice(order.total)}</span>
        </p>
        {order.status !== "completed" && (
          <div className="flex gap-2">
            {order.status === "pending" && (
              <button
                onClick={() => updateOrderStatus(order.id, "preparing")}
                className="flex-1 rounded-xl bg-secondary text-secondary-foreground py-3 text-sm font-800 active:scale-95 transition-transform"
              >
                Preparar
              </button>
            )}
            <button
              onClick={() => updateOrderStatus(order.id, "completed")}
              className="flex-1 rounded-xl bg-success text-success-foreground py-3 text-sm font-800 active:scale-95 transition-transform"
            >
              Marcar listo
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}

export function ActiveOrders() {
  const { orders: allOrders } = usePOS();
  // Orders from closed registers stay in Admin; here they would bury today's orders
  const orders = allOrders.filter((o) => !o.archived_date);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const counts = {
    pending: orders.filter((o) => o.status === "pending").length,
    preparing: orders.filter((o) => o.status === "preparing").length,
    completed: orders.filter((o) => o.status === "completed").length,
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-2xl font-900 text-foreground">Pedidos</h1>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
        {(["all", "pending", "preparing", "completed"] as const).map((f) => {
          const isActive = filter === f;
          const label = f === "all" ? `Todos (${orders.length})` : f === "pending" ? `Pendientes (${counts.pending})` : f === "preparing" ? `Preparando (${counts.preparing})` : `Listos (${counts.completed})`;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-800 transition-colors active:scale-95 ${isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground"
                }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-2">
            <span className="text-4xl">🍦</span>
            <p className="text-sm text-muted-foreground font-600">No hay pedidos</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 items-start">
            {filtered.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
