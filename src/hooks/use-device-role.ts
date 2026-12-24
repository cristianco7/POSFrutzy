import { useCallback, useState } from "react";

/** Who uses this device. It only simplifies the screen: Admin still needs its own login. */
export type DeviceRole = "kitchen" | "waiter" | "admin";

const STORAGE_KEY = "frutzy-role";
const ROLES: DeviceRole[] = ["kitchen", "waiter", "admin"];

export function clearDeviceRole() {
  localStorage.removeItem(STORAGE_KEY);
}

export function useDeviceRole() {
  const [role, setRole] = useState<DeviceRole | null>(
    () => ROLES.find((r) => r === localStorage.getItem(STORAGE_KEY)) ?? null,
  );

  const choose = useCallback((next: DeviceRole) => {
    localStorage.setItem(STORAGE_KEY, next);
    setRole(next);
  }, []);

  const clear = useCallback(() => {
    clearDeviceRole();
    setRole(null);
  }, []);

  return { role, choose, clear };
}
