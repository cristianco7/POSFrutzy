import { useCallback, useEffect, useState } from "react";
import { adminClient } from "@/lib/supabase";

export type AdminStatus = "loading" | "signedOut" | "notAdmin" | "error" | "admin";

/**
 * Tracks who is signed in to Admin. This only decides what to show: the
 * database policies are what actually stop other people from changing the menu.
 */
export function useAdminSession() {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [status, setStatus] = useState<AdminStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const { data } = adminClient.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    if (userId === null) {
      setStatus("signedOut");
      return;
    }
    let current = true;
    setStatus("loading");
    const check = async () => {
      const { data, error } = await adminClient
        .from("admins")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();
      if (!current) return;
      if (error) console.error("Error checking administrator:", error);
      setStatus(error ? "error" : data ? "admin" : "notAdmin");
    };
    void check();
    return () => {
      current = false;
    };
  }, [userId, attempt]);

  const signIn = useCallback(async (email: string, password: string): Promise<string | null> => {
    const { error } = await adminClient.auth.signInWithPassword({ email, password });
    if (!error) return null;
    return error.code === "invalid_credentials"
      ? "Correo o contraseña incorrectos."
      : "No se pudo entrar. Revisa la conexión e inténtalo de nuevo.";
  }, []);

  const signOut = useCallback(async () => {
    await adminClient.auth.signOut({ scope: "local" });
  }, []);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { status, signIn, signOut, retry };
}
