"use client";
import { useTick } from "@/lib/client";

export default function Countdown({ endMs, totalSec, now, big }: { endMs: number; totalSec: number; now: () => number; big?: boolean }) {
  useTick(200);
  const left = Math.max(0, endMs - now());
  const s = Math.ceil(left / 1000);
  const mm = Math.floor(s / 60);
  const ss = String(s % 60).padStart(2, "0");
  const pct = totalSec ? Math.min(100, (left / (totalSec * 1000)) * 100) : 0;
  const urgent = s <= 10;
  return (
    <div className={`countdown ${big ? "big" : ""} ${urgent ? "urgent" : ""}`}>
      <div className="time">{left === 0 ? "TIME!" : `${mm}:${ss}`}</div>
      <div className="bar"><div style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
