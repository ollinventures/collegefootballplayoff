"use client";
import { useEffect, useState } from "react";
import { useGame, post } from "@/lib/client";
import { TEAM_BY_ID, TEAMS } from "@/lib/teams";
import { resolveBracket } from "@/lib/bracket";
import Countdown from "@/components/Countdown";
import Bracket from "@/components/Bracket";
import { useOrigin } from "@/components/Qr";

export default function Host() {
  const [pin, setPin] = useState("");
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [msg, setMsg] = useState("");
  const [pickem, setPickem] = useState("");
  const [gift, setGift] = useState("");
  const [secs, setSecs] = useState("90");
  const origin = useOrigin();
  const { state, now, refresh } = useGame(null, 1200, true);

  useEffect(() => {
    const saved = localStorage.getItem("cfp_pin") || "";
    setPin(saved);
    post("/api/host", { action: "ping", pin: saved }).then((r) => {
      setAuthed(r.ok);
      setChecking(false);
    });
  }, []);

  useEffect(() => {
    if (state) {
      setPickem((p) => p || state.pickemUrl);
      setGift((g) => g || state.giftUrl);
      setSecs((s) => (document.activeElement?.id === "secs" ? s : String(state.settings.pitchSeconds)));
    }
  }, [state?.pickemUrl, state?.giftUrl, state?.settings.pitchSeconds]);

  async function act(body: Record<string, unknown>) {
    const r = await post("/api/host", { pin, ...body });
    setMsg(r.ok ? "" : r.data.error || "Failed");
    await refresh();
  }

  if (checking) return <main className="wrap center"><p className="sub">Loading...</p></main>;

  if (!authed) {
    return (
      <main className="wrap center">
        <h1 className="title">Host controls</h1>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await post("/api/host", { action: "ping", pin });
            if (r.ok) {
              localStorage.setItem("cfp_pin", pin);
              setAuthed(true);
            } else setMsg("Wrong PIN");
          }}
        >
          <input className="input" type="password" placeholder="Host PIN" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
          <button className="btn primary lg">Enter</button>
          {msg && <p className="err">{msg}</p>}
        </form>
      </main>
    );
  }

  if (!state) return <main className="wrap center"><p className="sub">Loading...</p></main>;

  const cur = state.current;
  const games = resolveBracket(state.winners);
  const ready = games.filter((g) => g.teamA && g.teamB && !g.winner);
  const game = cur ? games.find((g) => g.id === cur.gameId)! : null;
  const A = game ? TEAM_BY_ID[game.teamA!] : null;
  const B = game ? TEAM_BY_ID[game.teamB!] : null;
  const pname = (id: string | null) => state.players.find((p) => p.id === id)?.name ?? "No one on that team (volunteer)";
  const counts = TEAMS.map((t) => ({ t, n: state.players.filter((p) => p.teamId === t.id).length }));

  const nextLabel: Record<string, string> = {
    intro: "Start Team A pitch",
    pitch_a: "Start Team B pitch",
    pitch_b: "Open voting",
    vote: "Close voting and reveal",
  };

  return (
    <main className="host">
      <header className="host-top">
        <h1>Host controls</h1>
        <div className="row">
          <a className="btn sm" href="/screen" target="_blank">Open screen</a>
          <span className="pill">Code {state.code}</span>
          <span className="pill">{state.players.length} players</span>
        </div>
      </header>
      {msg && <p className="err">{msg}</p>}

      {state.phase === "lobby" && (
        <section className="card">
          <h3>Lobby</h3>
          <p className="sub">Show the join QR on the screen. When people are in, start the tournament.</p>
          <button className="btn primary lg" onClick={() => act({ action: "start" })}>Start tournament</button>
        </section>
      )}

      {state.phase !== "lobby" && !cur && state.phase !== "done" && (
        <section className="card">
          <h3>Next up</h3>
          {ready.map((g) => (
            <div className="row between" key={g.id}>
              <span>{g.roundName}: {TEAM_BY_ID[g.teamA!].name} vs {TEAM_BY_ID[g.teamB!].name}</span>
              <span className="row">
                <button className="btn sm primary" onClick={() => act({ action: "startGame", gameId: g.id })}>Pitch it</button>
                <button className="btn sm" onClick={() => act({ action: "randomDecide", gameId: g.id })}>Coin flip</button>
              </span>
            </div>
          ))}
          {!ready.length && <p className="sub">No playable games right now.</p>}
        </section>
      )}

      {cur && game && A && B && (
        <section className="card live">
          <h3>{game.roundName}: {A.name} vs {B.name}</h3>
          <div className="row between">
            <div><small>Team A pitcher</small><div><b>{pname(cur.pitcherA)}</b> ({A.name})</div></div>
            <div><small>Team B pitcher</small><div><b>{pname(cur.pitcherB)}</b> ({B.name})</div></div>
          </div>
          {cur.stage === "intro" && <button className="btn sm" onClick={() => act({ action: "redraw" })}>Redraw pitchers</button>}
          <p className="sub">Stage: <b>{cur.stage.replace("_", " ")}</b>{cur.stage === "vote" ? ` · ${cur.voted} / ${state.players.length} votes in` : ""}</p>
          {cur.timerEnd && <Countdown endMs={cur.timerEnd} totalSec={cur.timerTotal ?? 90} now={now} />}

          {cur.stage !== "result" && (
            <button className="btn primary lg" onClick={() => act({ action: "next" })}>{nextLabel[cur.stage]}</button>
          )}
          {cur.timerEnd && (
            <div className="row">
              <button className="btn sm" onClick={() => act({ action: "addTime" })}>+30s</button>
              <button className="btn sm" onClick={() => act({ action: "restartTimer" })}>Restart timer</button>
            </div>
          )}

          {cur.stage === "result" && cur.tally && (
            <>
              <p className="sub">Votes: {A.name} {cur.tally.a} · {B.name} {cur.tally.b}{cur.tally.a === cur.tally.b ? " (tie, your call)" : ""}</p>
              <div className="row">
                <button className={`btn lg ${cur.tally.a >= cur.tally.b ? "primary" : ""}`} onClick={() => act({ action: "decide", side: "a" })}>{A.name} advances</button>
                <button className={`btn lg ${cur.tally.b >= cur.tally.a ? "primary" : ""}`} onClick={() => act({ action: "decide", side: "b" })}>{B.name} advances</button>
              </div>
            </>
          )}
          <button className="btn sm danger" onClick={() => act({ action: "cancelGame" })}>Cancel this game</button>
        </section>
      )}

      {state.phase === "done" && state.champion && (
        <section className="card"><h3>Champion: {TEAM_BY_ID[state.champion].name} 🏆</h3></section>
      )}

      <section className="card">
        <h3>Big screen</h3>
        <div className="row">
          {(["auto", "bracket", "lobby"] as const).map((s) => (
            <button key={s} className={`btn sm ${state.screen === s ? "primary" : ""}`} onClick={() => act({ action: "screen", screen: s })}>
              {s === "auto" ? "Auto" : s === "bracket" ? "Show bracket" : "Show join QR"}
            </button>
          ))}
        </div>
        <p className="sub">Screen URL: {origin}/screen</p>
      </section>

      <section className="card">
        <h3>Settings</h3>
        <div className="row">
          <label>Pitch seconds</label>
          <input id="secs" className="input sm" inputMode="numeric" value={secs} onChange={(e) => setSecs(e.target.value)} />
          <button className="btn sm" onClick={() => act({ action: "settings", pitchSeconds: Number(secs) })}>Save</button>
        </div>
        <div className="row">
          <input className="input" placeholder="ESPN bracket group invite link (shows as a QR)" value={pickem} onChange={(e) => setPickem(e.target.value)} />
          <button className="btn sm" onClick={() => act({ action: "pickem", url: pickem })}>Save</button>
          <input className="input" placeholder="Amazon gift list link for the hospital (shows as a QR)" value={gift} onChange={(e) => setGift(e.target.value)} />
          <button className="btn sm" onClick={() => act({ action: "gift", url: gift })}>Save</button>
        </div>
      </section>

      <section className="card">
        <h3>Bracket</h3>
        <Bracket winners={state.winners} activeGameId={cur?.gameId} />
        <div className="row">
          <button className="btn sm" onClick={() => act({ action: "undo" })} disabled={!state.history.length}>Undo last result</button>
        </div>
      </section>

      <section className="card">
        <h3>Teams ({state.players.length} players)</h3>
        {counts.map(({ t, n }) => (
          <details key={t.id}>
            <summary><span className="seed" style={{ background: t.color }}>{t.id}</span> {t.name} ({n})</summary>
            {state.players.filter((p) => p.teamId === t.id).map((p) => (
              <div className="row between" key={p.id}>
                <span>{p.name}</span>
                <span className="row">
                  <select className="input sm" value={p.teamId} onChange={(e) => act({ action: "setTeam", id: p.id, teamId: Number(e.target.value) })}>
                    {TEAMS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                  <button className="btn sm danger" onClick={() => act({ action: "kick", id: p.id })}>Remove</button>
                </span>
              </div>
            ))}
          </details>
        ))}
      </section>

      <section className="card">
        <h3>Danger zone</h3>
        <div className="row">
          <button className="btn sm danger" onClick={() => confirm("Reset the bracket and keep players?") && act({ action: "reset", keepPlayers: true })}>Reset bracket (keep players)</button>
          <button className="btn sm danger" onClick={() => confirm("Wipe everything including players?") && act({ action: "reset", keepPlayers: false })}>Full reset</button>
        </div>
      </section>
    </main>
  );
}
