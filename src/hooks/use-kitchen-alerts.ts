import { useCallback, useEffect, useRef, useState } from "react";

/** Current time, refreshed so that waiting times stay up to date on screen. */
export function useNow(intervalMs = 15000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

function playChime(ctx: AudioContext) {
  [880, 1175, 1568].forEach((frequency, i) => {
    const start = ctx.currentTime + i * 0.18;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.4, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.4);
  });
}

/**
 * Plays a chime when an unseen pending order arrives. Browsers block audio
 * until the user taps the page, so sound starts off and is enabled by a button.
 */
export function useNewOrderChime(pendingIds: string[], loading: boolean) {
  const [enabled, setEnabled] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const seen = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (loading) return;
    const hasNew = seen.current !== null && pendingIds.some((id) => !seen.current!.has(id));
    seen.current = new Set([...(seen.current ?? []), ...pendingIds]);
    if (hasNew && enabled && context.current) playChime(context.current);
  }, [pendingIds, loading, enabled]);

  useEffect(() => () => void context.current?.close(), []);

  const toggle = useCallback(() => {
    if (enabled) {
      setEnabled(false);
      return;
    }
    context.current ??= new AudioContext();
    void context.current.resume();
    playChime(context.current);
    setEnabled(true);
  }, [enabled]);

  return { enabled, toggle };
}

/** Keeps the kitchen tablet from going to sleep, where the browser allows it. */
export function useWakeLock() {
  useEffect(() => {
    if (!("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let active = true;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (active) lock = next;
        else void next.release();
      } catch {
        // Denied by the device, for example on low battery. The screen still works.
      }
    };
    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, []);
}
