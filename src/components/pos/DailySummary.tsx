import { usePOS } from "@/context/POSContext";
import { formatPrice } from "@/data/products";
import { TrendingUp, ShoppingBag, CheckCircle2, Clock } from "lucide-react";

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
}

function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      <p className="text-sm text-muted-foreground font-700 flex items-center gap-1.5">
        <Icon className="w-4 h-4 flex-shrink-0" /> {label}
      </p>
      <p className="text-2xl font-900 text-foreground mt-1">{value}</p>
    </div>
  );
}

export function DailySummary() {
  const { orders, categories, products } = usePOS();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter((o) => o.createdAt >= today);
  const completedToday = todayOrders.filter((o) => o.status === "completed");
  const dailyRevenue = completedToday.reduce((sum, o) => sum + o.total, 0);
  const pendingRevenue = todayOrders
    .filter((o) => o.status !== "completed")
    .reduce((sum, o) => sum + o.total, 0);

  // Top products today
  const productSales: Record<string, { name: string; qty: number; revenue: number }> = {};
  todayOrders.forEach((order) => {
    order.items.forEach((item) => {
      if (!productSales[item.product.id]) {
        productSales[item.product.id] = { name: item.product.name, qty: 0, revenue: 0 };
      }
      productSales[item.product.id].qty += item.quantity;
      productSales[item.product.id].revenue += item.totalPrice;
    });
  });
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Category breakdown
  const catSales: Record<string, { name: string; emoji: string; revenue: number }> = {};
  todayOrders.forEach((order) => {
    order.items.forEach((item) => {
      const cat = categories.find((c) => c.id === item.product.categoryId);
      if (!cat) return;
      if (!catSales[cat.id]) catSales[cat.id] = { name: cat.name, emoji: cat.emoji, revenue: 0 };
      catSales[cat.id].revenue += item.totalPrice;
    });
  });
  const catBreakdown = Object.values(catSales).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-2xl font-900 text-foreground">Resumen del día</h1>
        <p className="text-sm text-muted-foreground">
          {today.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            icon={TrendingUp}
            label="Vendido"
            value={formatPrice(dailyRevenue)}
          />
          <StatCard
            icon={Clock}
            label="En proceso"
            value={formatPrice(pendingRevenue)}
          />
          <StatCard
            icon={ShoppingBag}
            label="Pedidos"
            value={String(todayOrders.length)}
          />
          <StatCard
            icon={CheckCircle2}
            label="Listos"
            value={String(completedToday.length)}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-4 items-start">
        {/* Top Products */}
        {topProducts.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
            <h2 className="font-900 text-foreground text-base mb-3">Productos más vendidos</h2>
            <div className="space-y-2">
              {topProducts.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-900 text-muted-foreground w-4">{idx + 1}</span>
                    <span className="text-sm font-600 text-foreground">{p.name}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-800 text-foreground">{formatPrice(p.revenue)}</p>
                    <p className="text-xs text-muted-foreground">{p.qty} uds</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category breakdown */}
        {catBreakdown.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
            <h2 className="font-900 text-foreground text-base mb-3">Por categoría</h2>
            <div className="space-y-2">
              {catBreakdown.map((c, idx) => {
                const pct = (c.revenue / (dailyRevenue + pendingRevenue || 1)) * 100;
                return (
                  <div key={idx}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-600 text-foreground">{c.emoji} {c.name}</span>
                      <span className="font-800 text-foreground">{formatPrice(c.revenue)}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        </div>

        {todayOrders.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 gap-2">
            <span className="text-5xl">📊</span>
            <p className="text-base font-800 text-foreground">Sin ventas aún hoy</p>
            <p className="text-sm text-muted-foreground">Los datos aparecerán al registrar pedidos</p>
          </div>
        )}
      </div>
    </div>
  );
}
