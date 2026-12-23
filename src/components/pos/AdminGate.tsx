import { useState } from "react";
import { useAdminSession } from "@/hooks/use-admin-session";
import { AdminPanel } from "./AdminPanel";

const inputClass =
  "w-full rounded-xl border border-input bg-card px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-ring";
const buttonClass =
  "w-full rounded-xl py-3 font-800 active:scale-95 transition-transform disabled:opacity-60 disabled:cursor-not-allowed";

/** Shows the admin panel only to signed-in administrators. */
export function AdminGate() {
  const { status, signIn, signOut, retry } = useAdminSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "admin") return <AdminPanel onSignOut={signOut} />;
  if (status === "loading") {
    return <p role="status" className="py-24 text-center text-muted-foreground">Cargando...</p>;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError(null);
    setError(await signIn(email.trim(), password));
    setPassword("");
    setSending(false);
  };

  return (
    <div className="h-full overflow-y-auto flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="text-center">
          <img src="/logo.webp" alt="Frutzy Heladería" className="w-28 h-28 mx-auto" />
          <h1 className="mt-3 text-2xl font-900 text-foreground">Administración</h1>
        </div>

        {status === "signedOut" ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-sm font-800 text-foreground">
              <span className="block mb-1">Correo</span>
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-800 text-foreground">
              <span className="block mb-1">Contraseña</span>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </label>
            {error && <p role="alert" className="text-sm font-700 text-destructive">{error}</p>}
            <button type="submit" disabled={sending} className={`${buttonClass} bg-primary text-primary-foreground`}>
              {sending ? "Entrando..." : "Entrar"}
            </button>
          </form>
        ) : (
          <>
            <p role="alert" className="text-sm font-700 text-destructive text-center">
              {status === "notAdmin"
                ? "Esta cuenta no es administradora."
                : "No se pudo comprobar tu cuenta. Revisa la conexión."}
            </p>
            {status === "error" && (
              <button onClick={retry} className={`${buttonClass} bg-primary text-primary-foreground`}>
                Reintentar
              </button>
            )}
            <button onClick={signOut} className={`${buttonClass} bg-secondary text-secondary-foreground`}>
              Usar otra cuenta
            </button>
          </>
        )}
      </div>
    </div>
  );
}
