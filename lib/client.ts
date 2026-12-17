"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicState } from "./types";

export async function post(path: string, body: unknown): Promise<{ ok: boolean; data: any }> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: "Network error" } };
  }
}

export function useGame(pid: string | null, intervalMs = 1500, withCode = false, enabled = true) {
  const [state, setState] = useState<PublicState | null>(null);
  const [offline, setOffline] = useState(false);
  const offset = useRef(0);
  const vRef = useRef<number | null>(null);
  const lastV = useRef<number | null>(null);
  const pidRef = useRef<string | null>(pid);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  const freshNext = useRef(false);
  const fetchOnce = useCallback(async () => {
    try {
      const q = new URLSearchParams();
      if (pidRef.current) q.set("pid", pidRef.current);
      if (withCode) q.set("screen", "1");
      if (vRef.current !== null) q.set("v", String(vRef.current));
      if (freshNext.current) { q.set("fresh", "1"); freshNext.current = false; }
      const res = await fetch(`/api/state?${q.toString()}`, { cache: "no-store" });
      const data = await res.json();
      offset.current = data.serverNow - Date.now();
      // Never go backwards: a stale server instance can answer with an older version.
      const stale = lastV.current !== null && data.v < lastV.current;
      if (!data.unchanged && !stale) {
        vRef.current = data.v;
        lastV.current = data.v;
        if (alive.current) setState(data as PublicState);
      }
      if (alive.current) setOffline(false);
    } catch {
      if (alive.current) setOffline(true);
    }
  }, [withCode]);

  const refresh = useCallback(async () => {
    vRef.current = null;
    freshNext.current = true;
    await fetchOnce();
  }, [fetchOnce]);

  useEffect(() => {
    pidRef.current = pid;
    vRef.current = null;
    lastV.current = null;
    setState(null);
  }, [pid]);

  useEffect(() => {
    alive.current = true;
    if (!enabled) return;
    const loop = async () => {
      await fetchOnce();
      if (alive.current) timer.current = setTimeout(loop, intervalMs);
    };
    loop();
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [fetchOnce, intervalMs, enabled]);

  const now = useCallback(() => Date.now() + offset.current, []);
  return { state, offline, refresh, now };
}

export function useTick(ms = 250) {
  const [, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}
