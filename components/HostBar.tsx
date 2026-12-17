"use client";
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/client";
import { hostActions } from "@/lib/hostActions";
import type { PublicState } from "@/lib/types";

/**
 * Host controls that live on the TV screen. Hidden by default (small lock icon bottom left).
 * Once the PIN is entered, the space bar triggers the main action even when the bar is hidden.
 */
export default function HostBar({ state, refresh }: { state: PublicState; refresh: () => void }) {
  const [pin, setPin] = useState("");
  const [authed, setAuthed] = useState(false);
  const [open, setOpen] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const pinRef = useRef("");

  useEffect(() => {
    const saved = localStorage.getItem("cfp_pin") || "";
    pinRef.current = saved;
    post("/api/host", { action: "ping", pin: saved }).then((r) => {
      if (r.ok) setAuthed(true);
    });
  }, []);

  const actions = authed ? hostActions(state) : [];

  async function act(body: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    const r = await post("/api/host", { pin: pinRef.current, ...body });
    setMsg(r.ok ? "" : r.data.error || "Failed");
    await refresh();
    setBusy(false);
  }

  const stateRef = useRef(state);
  stateRef.current = state;
  const busyRef = useRef(busy);
  busyRef.current = busy;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!authed) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if (e.code === "Space") {
        e.preventDefault();
        const primary = hostActions(stateRef.current).find((a) => a.primary);
        if (primary && !busyRef.current) act(primary.body);
      } else if (e.key === "h") {
        setOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authed]);

  async function submitPin(e: React.FormEvent) {
    e.preventDefault();
    const r = await post("/api/host", { action: "ping", pin });
    if (r.ok) {
      localStorage.setItem("cfp_pin", pin);
      pinRef.current = pin;
      setAuthed(true);
      setMsg("");
    } else setMsg("Wrong PIN");
  }

  if (!open) {
    return (
      <button className="hostlock" onClick={() => setOpen(true)} aria-label="Host controls">
        {authed ? "Host" : "🔒"}
      </button>
    );
  }

  return (
    <div className="hostbar">
      {!authed ? (
        <form className="row" onSubmit={submitPin}>
          <input className="input sm" type="password" placeholder="Host PIN" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
          <button className="btn sm primary">Unlock</button>
          <button type="button" className="btn sm" onClick={() => setOpen(false)}>Close</button>
          {msg && <span className="err">{msg}</span>}
        </form>
      ) : (
        <div className="row">
          {actions.map((a, i) => (
            <button key={i} disabled={busy} className={`btn ${a.primary ? "primary" : ""}`} onClick={() => act(a.body)}>
              {a.label}
            </button>
          ))}
          <span className="hint">Space = main button</span>
          <span className="grow" />
          <button className="btn sm" onClick={() => act({ action: "screen", screen: state.screen === "bracket" ? "auto" : "bracket" })}>
            {state.screen === "bracket" ? "Back to game" : "Show bracket"}
          </button>
          <button className="btn sm" onClick={() => act({ action: "undo" })} disabled={!state.history.length}>Undo</button>
          <a className="btn sm" href="/host" target="_blank">Settings</a>
          <button className="btn sm" onClick={() => setOpen(false)}>Hide</button>
          {msg && <span className="err">{msg}</span>}
        </div>
      )}
    </div>
  );
}
