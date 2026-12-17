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

export function useGame(pid: string | null, intervalMs = 1500, withCode = false) {
  const [state, setState] = useState<PublicState | null>(null);
  const [offline, setOffline] = useState(false);
  const offset = useRef(0);
  const vRef = useRef<number | null>(null);
  const pidRef = useRef<string | null>(pid);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  const fetchOnce = useCallback(async () => {
    try {
      const q = new URLSearchParams();
      if (pidRef.current) q.set("pid", pidRef.current);
      if (withCode) q.set("screen", "1");
      if (vRef.current !== null) q.set("v", String(vRef.current));
      const res = await fetch(`/api/state?${q.toString()}`, { cache: "no-store" });
      const data = await res.json();
      offset.current = data.serverNow - Date.now();
      if (!data.unchanged) {
        vRef.current = data.v;
        if (alive.current) setState(data as PublicState);
      }
      if (alive.current) setOffline(false);
    } catch {
      if (alive.current) setOffline(true);
    }
  }, [withCode]);

  const refresh = useCallback(async () => {
    vRef.current = null;
    await fetchOnce();
  }, [fetchOnce]);

  useEffect(() => {
    pidRef.current = pid;
    vRef.current = null;
  }, [pid]);

  useEffect(() => {
    alive.current = true;
    const loop = async () => {
      await fetchOnce();
      if (alive.current) timer.current = setTimeout(loop, intervalMs);
    };
    loop();
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [fetchOnce, intervalMs]);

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
