import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Bell, BellOff, CheckCircle2, ChefHat, Clock, Maximize2, Undo2 } from "lucide-react";
import { usePOS } from "@/context/POSContext";
import { useNewOrderChime, useNow, useWakeLock } from "@/hooks/use-kitchen-alerts";
import { elapsedMinutes, getUrgency, kitchenQueue, type Urgency } from "@/lib/kitchen";
import type { Order, OrderStatus } from "@/types/pos";
import { ItemDetails } from "./ItemDetails";
import { ProductPhoto } from "./ProductPhoto";

const URGENCY_STYLE: Record<Urgency, { card: string; timer: string }> = {
  ok: { card: "border-border", timer: "bg-success/15 text-foreground" },
  warning: { card: "border-warning", timer: "bg-warning text-warning-foreground" },
  late: { card: "border-destructive", timer: "bg-destructive text-destructive-foreground" },
};

interface KitchenCardProps {
  order: Order;
  now: number;
  onAdvance: (order: Order) => void;
}

function KitchenCard({ order, now, onAdvance }: KitchenCardProps) {
  const minutes = elapsedMinutes(order.createdAt, now);
  const urgency = getUrgency(minutes);
  const style = URGENCY_STYLE[urgency];
  const TimerIcon = urgency === "late" ? AlertTriangle : Clock;
  const pending = order.status === "pending";

  return (
    <article className={`rounded-3xl border-2 bg-card p-4 shadow-card flex flex-col gap-3 ${style.card}`}>
      <header className="flex items-center justify-between gap-2">
        <div>
          <p className="text-2xl font-900 text-foreground leading-none">{order.location}</p>
          <p className="text-sm font-700 text-muted-foreground mt-1">Pedido #{order.orderNumber}</p>
        </div>
        <span className={`rounded-xl px-3 py-1.5 text-base font-900 flex items-center gap-1.5 whitespace-nowrap ${style.timer}`}>
          <TimerIcon className="w-5 h-5" /> {minutes} min
        </span>
      </header>

      <ul className="space-y-2">
        {order.items.map((item, idx) => (
          <li key={idx} className="flex gap-3 rounded-2xl bg-background border border-border p-2">
            <ProductPhoto product={item.product} className="w-20 h-20 rounded-xl flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-base font-900 text-foreground leading-tight">
                <span className="text-primary">{item.quantity}×</span> {item.product.name}
              </p>
              <ItemDetails item={item} className="text-sm mt-0.5" />
            </div>
          </li>
        ))}
      </ul>

      {order.customerNote && (
        <p className="text-sm font-700 bg-accent/30 text-foreground rounded-xl px-3 py-2">📝 {order.customerNote}</p>
      )}

      <button
        onClick={() => onAdvance(order)}
        className={`w-full rounded-2xl py-4 font-900 text-base active:scale-95 transition-transform flex items-center justify-center gap-2 ${
          pending ? "bg-kitchen text-kitchen-foreground" : "bg-success text-success-foreground"
        }`}
      >
        {pending ? <ChefHat className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
        {pending ? "Iniciar preparación" : "Marcar como listo"}
      </button>
    </article>
  );
}

interface KitchenViewProps {
  /** True on the dedicated /cocina page, which has no navigation bar. */
  standalone?: boolean;
}

export function KitchenView({ standalone = false }: KitchenViewProps) {
  const { orders, loading, updateOrderStatus } = usePOS();
  const now = useNow();
  const [lastDoneId, setLastDoneId] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const columns = [
    { title: "Pendientes", orders: useMemo(() => kitchenQueue(orders, "pending"), [orders]) },
    { title: "Preparando", orders: useMemo(() => kitchenQueue(orders, "preparing"), [orders]) },
  ];
  const pending = columns[0].orders;
  const pendingIds = useMemo(() => pending.map((o) => o.id), [pending]);
  const total = pending.length + columns[1].orders.length;

  const chime = useNewOrderChime(pendingIds, loading);
  useWakeLock();

  const lastDone = orders.find((o) => o.id === lastDoneId && o.status === "completed" && !o.archived_date);

  const changeStatus = async (order: Order, status: OrderStatus) => {
    setLastDoneId(status === "completed" ? order.id : null);
    setSaveFailed(!(await updateOrderStatus(order.id, status)));
  };

  const iconButton =
    "h-11 px-3 rounded-xl bg-secondary text-secondary-foreground text-sm font-800 flex items-center gap-2 active:scale-95";

  return (
    <div className="flex flex-col h-full">
      <header className="px-4 pt-4 pb-3 flex items-center gap-2">
        {standalone && (
          <Link to="/" aria-label="Volver a la caja" className={iconButton}>
            <ArrowLeft className="w-5 h-5" />
          </Link>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-900 text-foreground flex items-center gap-2">
            {standalone && <img src="/logo.webp" alt="" className="w-12 h-12" />} Cocina
          </h1>
          <p className="text-sm text-muted-foreground">{total} pedidos activos</p>
        </div>
        <button onClick={chime.toggle} aria-pressed={chime.enabled} aria-label="Sonido de pedidos nuevos" className={iconButton}>
          {chime.enabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
          <span className="hidden sm:inline">{chime.enabled ? "Sonido activo" : "Activar sonido"}</span>
        </button>
        {!standalone && (
          <Link to="/cocina" aria-label="Pantalla completa de cocina" className={iconButton}>
            <Maximize2 className="w-5 h-5" />
          </Link>
        )}
      </header>

      {saveFailed && (
        <p role="alert" className="mx-4 mb-3 rounded-xl bg-destructive text-destructive-foreground px-4 py-2 text-sm font-800">
          No se pudo guardar el cambio. Revisa la conexión e inténtalo de nuevo.
        </p>
      )}

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {loading ? (
          <p className="text-center text-muted-foreground py-16">Cargando pedidos...</p>
        ) : total === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <span className="text-6xl" aria-hidden="true">✅</span>
            <p className="text-lg font-800 text-foreground">¡Todo listo!</p>
            <p className="text-sm text-muted-foreground">No hay pedidos pendientes</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4 items-start">
            {columns.map((column) => (
              <section key={column.title} aria-label={column.title}>
                <h2 className="text-base font-900 text-foreground mb-2">
                  {column.title} ({column.orders.length})
                </h2>
                <div className="grid 2xl:grid-cols-2 gap-3 items-start">
                  {column.orders.map((order) => (
                    <KitchenCard
                      key={order.id}
                      order={order}
                      now={now}
                      onAdvance={(o) => changeStatus(o, o.status === "pending" ? "preparing" : "completed")}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {lastDone && (
        <div className="px-4 py-3 border-t border-border bg-card flex items-center justify-between gap-3">
          <p className="text-sm font-800 text-foreground">
            {lastDone.location} · Pedido #{lastDone.orderNumber} listo
          </p>
          <button onClick={() => changeStatus(lastDone, "preparing")} className={iconButton}>
            <Undo2 className="w-5 h-5" /> Deshacer
          </button>
        </div>
      )}
    </div>
  );
}
