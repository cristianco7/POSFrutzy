import { useNavigate } from "react-router-dom";
import { KitchenView } from "@/components/pos/KitchenView";
import { POSProvider } from "@/context/POSContext";
import { clearDeviceRole } from "@/hooks/use-device-role";

export default function Kitchen() {
  const navigate = useNavigate();
  const exit = () => {
    clearDeviceRole();
    navigate("/");
  };

  return (
    <POSProvider>
      <main className="h-[100dvh] bg-background">
        <KitchenView onExit={exit} />
      </main>
    </POSProvider>
  );
}
