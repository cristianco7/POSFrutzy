import { useMemo, useRef, useState } from "react";
import { AlertTriangle, Bell, CheckCircle2, Clock, Undo2, Users } from "lucide-react";
import { usePOS } from "@/context/POSContext";
import { useNewOrderChime, useNow, useWakeLock } from "@/hooks/use-kitchen-alerts";
import { elapsedMinutes, getUrgency, kitchenQueue, type Urgency } from "@/lib/kitchen";
import type { Order, OrderStatus } from "@/types/pos";
import { ItemDetails } from "./ItemDetails";
import { ProductPhoto } from "./ProductPhoto";

/** After finishing an order the next one takes its place: a double tap must not finish both. */
const DOUBLE_TAP_MS = 800;

const URGENCY_STYLE: Record<Urgency, { card: string; timer: string }> = {
  ok: { card: "border-border", timer: "bg-success/15 text-foreground" },
  warning: { card: "border-warning", timer: "bg-warning text-warning-foreground" },
  late: { card: "border-destructive", timer: "bg-destructive text-destructive-foreground" },
};

interface KitchenCardProps {
  order: Order;
  now: number;
  onDone: (order: Order) => void;
}

function KitchenCard({ order, now, onDone }: KitchenCardProps) {
  const minutes = elapsedMinutes(order.createdAt, now);
  const urgency = getUrgency(minutes);
  const style = URGENCY_STYLE[urgency];
  const TimerIcon = urgency === "late" ? AlertTriangle : Clock;

  return (
    <article className={`rounded-3xl border-4 bg-card p-4 shadow-card flex flex-col gap-3 ${style.card}`}>
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-3xl font-900 text-foreground leading-none">{order.location}</h2>
        <span className={`rounded-xl px-3 py-2 text-lg font-900 flex items-center gap-1.5 whitespace-nowrap ${style.timer}`}>
          <TimerIcon className="w-6 h-6" /> {minutes} min
        </span>
      </header>

      <ul className="space-y-2">
        {order.items.map((item, idx) => (
          <li key={idx} className="flex gap-3 rounded-2xl bg-background border border-border p-2">
            <ProductPhoto product={item.product} className="w-24 h-24 rounded-xl flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xl font-900 text-foreground leading-tight">
                <span className="text-primary text-2xl">{item.quantity}×</span> {item.product.name}
              </p>
              <ItemDetails item={item} className="text-lg leading-snug mt-1" />
            </div>
          </li>
        ))}
      </ul>

      {order.customerNote && (
        <p className="text-lg font-700 bg-accent/30 text-foreground rounded-xl px-3 py-2">📝 {order.customerNote}</p>
      )}

      <button
        onClick={() => onDone(order)}
        className="w-full rounded-2xl py-5 font-900 text-2xl bg-success text-success-foreground active:scale-95 transition-transform flex items-center justify-center gap-3"
      >
        <CheckCircle2 className="w-8 h-8" /> Listo
      </button>
    </article>
  );
}

interface KitchenViewProps {
  /** Given when the kitchen fills the whole screen, to go back to choosing who uses the device. */
  onExit?: () => void;
}

export function KitchenView({ onExit }: KitchenViewProps) {
  const { orders, loading, updateOrderStatus } = usePOS();
  const now = useNow();
  const [lastDoneId, setLastDoneId] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const lastDoneAt = useRef(0);

  // "preparing" is no longer set here, but orders saved with it must not disappear
  const queue = useMemo(() => kitchenQueue(orders, "pending", "preparing"), [orders]);
  const queueIds = useMemo(() => queue.map((o) => o.id), [queue]);

  const chime = useNewOrderChime(queueIds, loading);
  useWakeLock();

  const lastDone = orders.find((o) => o.id === lastDoneId && o.status === "completed" && !o.archived_date);

  const changeStatus = async (order: Order, status: OrderStatus) => {
    setLastDoneId(status === "completed" ? order.id : null);
    setSaveFailed(!(await updateOrderStatus(order.id, status)));
  };

  const finish = (order: Order) => {
    if (Date.now() - lastDoneAt.current < DOUBLE_TAP_MS) return;
    lastDoneAt.current = Date.now();
    void changeStatus(order, "completed");
  };

  return (
    <div className="flex flex-col h-full">
      <header className="px-4 pt-4 pb-3 flex items-center gap-3">
        {onExit && <img src="/logo.webp" alt="" className="w-12 h-12" />}
        <h1 className="flex-1 text-2xl font-900 text-foreground">
          {queue.length === 1 ? "1 pedido por hacer" : `${queue.length} pedidos por hacer`}
        </h1>
        {onExit && (
          <button
            onClick={onExit}
            className="h-11 px-3 rounded-xl bg-secondary text-secondary-foreground text-sm font-800 flex items-center gap-2 active:scale-95"
          >
            <Users className="w-5 h-5" /> Cambiar
          </button>
        )}
      </header>

      {!chime.enabled && (
        <button
          onClick={chime.enable}
          className="mx-4 mb-3 rounded-2xl bg-accent text-accent-foreground px-4 py-4 text-lg font-900 flex items-center justify-center gap-3 active:scale-95"
        >
          <Bell className="w-7 h-7 flex-shrink-0" /> Toca aquí para activar el sonido
        </button>
      )}

      {saveFailed && (
        <p role="alert" className="mx-4 mb-3 rounded-xl bg-destructive text-destructive-foreground px-4 py-3 text-lg font-800">
          No se pudo guardar el cambio. Revisa el internet e inténtalo de nuevo.
        </p>
      )}

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {loading ? (
          <p className="text-center text-xl text-muted-foreground py-16">Cargando pedidos...</p>
        ) : queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
            <span className="text-7xl" aria-hidden="true">✅</span>
            <p className="text-3xl font-900 text-foreground">¡Todo listo!</p>
            <p className="text-lg text-muted-foreground">Los pedidos nuevos aparecen aquí solos</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 2xl:grid-cols-3 gap-4 items-start">
            {queue.map((order) => (
              <KitchenCard key={order.id} order={order} now={now} onDone={finish} />
            ))}
          </div>
        )}
      </div>

      {lastDone && (
        <div className="px-4 py-3 border-t border-border bg-card flex items-center justify-between gap-3">
          <p className="text-lg font-800 text-foreground">{lastDone.location}: listo</p>
          <button
            onClick={() => changeStatus(lastDone, "pending")}
            className="h-14 px-5 rounded-2xl bg-secondary text-secondary-foreground text-lg font-900 flex items-center gap-2 active:scale-95"
          >
            <Undo2 className="w-6 h-6" /> Deshacer
          </button>
        </div>
      )}
    </div>
  );
}
