import { ChefHat, IceCream2, Settings } from "lucide-react";
import type { DeviceRole } from "@/hooks/use-device-role";

const OPTIONS: { role: DeviceRole; label: string; hint: string; icon: React.ElementType; style: string }[] = [
  { role: "kitchen", label: "Cocina", hint: "Ver qué hay que preparar", icon: ChefHat, style: "bg-kitchen text-kitchen-foreground" },
  { role: "waiter", label: "Mesero", hint: "Tomar pedidos", icon: IceCream2, style: "bg-primary text-primary-foreground" },
  { role: "admin", label: "Administración", hint: "Ventas, precios y sabores", icon: Settings, style: "bg-secondary text-secondary-foreground" },
];

export function RolePicker({ onChoose }: { onChoose: (role: DeviceRole) => void }) {
  return (
    <main className="min-h-[100dvh] bg-background flex flex-col items-center justify-center gap-6 p-6">
      <img src="/logo.webp" alt="Frutzy Heladería" className="w-28 h-28" />
      <h1 className="text-3xl font-900 text-foreground text-center">¿Qué vas a hacer?</h1>
      <div className="w-full max-w-4xl grid md:grid-cols-3 gap-4">
        {OPTIONS.map(({ role, label, hint, icon: Icon, style }) => (
          <button
            key={role}
            onClick={() => onChoose(role)}
            className={`rounded-3xl p-6 flex md:flex-col items-center gap-4 text-left md:text-center active:scale-95 transition-transform ${style}`}
          >
            <Icon className="w-14 h-14 flex-shrink-0" />
            <span>
              <span className="block text-2xl font-900">{label}</span>
              <span className="block text-base font-700">{hint}</span>
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
