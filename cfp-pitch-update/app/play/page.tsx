"use client";
import { useEffect, useRef, useState } from "react";
import { useGame, post } from "@/lib/client";
import { TEAMS, TEAM_BY_ID } from "@/lib/teams";
import { resolveBracket } from "@/lib/bracket";
import Bracket from "@/components/Bracket";
import TeamCard from "@/components/TeamCard";
import Compare from "@/components/Compare";
import Countdown from "@/components/Countdown";

type Tab = "live" | "team" | "bracket" | "teams";

export default function Play() {
  const [pid, setPid] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [ready, setReady] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("live");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setPid(localStorage.getItem("cfp_pid"));
    setName(localStorage.getItem("cfp_name") || "");
    const fromUrl = new URLSearchParams(window.location.search).get("code") || "";
    setCode(fromUrl.replace(/\D/g, "").slice(0, 4));
    setReady(true);
  }, []);

  const { state, offline, refresh, now } = useGame(ready ? pid : null, 1500);
  const me = state?.me.player ?? null;

  async function join(n: string, existing: string | null) {
    setJoining(true);
    setError("");
    const r = await post("/api/join", { name: n, id: existing, code });
    setJoining(false);
    if (!r.ok) return setError(r.data.error || "Could not join");
    localStorage.setItem("cfp_pid", r.data.player.id);
    localStorage.setItem("cfp_name", r.data.player.name);
    setPid(r.data.player.id);
    setName(r.data.player.name);
    setTimeout(refresh, 50);
  }

  if (!ready || !state) {
    return <main className="wrap center"><p className="sub">Loading{offline ? " (reconnecting...)" : "..."}</p></main>;
  }

  if (!me) {
    return (
      <main className="wrap center">
        <h1 className="title">CFP Pitch Competition</h1>
        <p className="sub">Enter the game code from the TV and your name to get your team.</p>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            join(name, pid);
          }}
        >
          <input className="input codein" inputMode="numeric" pattern="[0-9]*" placeholder="Game code" value={code} maxLength={4} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} autoFocus={!code} />
          <input className="input" placeholder="Your name" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} autoFocus={!!code} />
          <button className="btn primary lg" disabled={joining || !name.trim() || code.length !== 4}>{joining ? "Joining..." : "Join"}</button>
          {error && <p className="err">{error}</p>}
        </form>
      </main>
    );
  }

  const team = TEAM_BY_ID[me.teamId];
  const games = resolveBracket(state.winners);
  const eliminated = games.some((g) => g.winner && g.winner !== me.teamId && (g.teamA === me.teamId || g.teamB === me.teamId));
  const tabs: [Tab, string][] = [["live", "Live"], ["team", "My Team"], ["bracket", "Bracket"], ["teams", "All Teams"]];

  return (
    <main className="phone">
      <header className="topbar" style={{ borderBottomColor: team.color }}>
        <div>
          <div className="hello">{me.name}</div>
          <div className="myteam"><span className="seed" style={{ background: team.color }}>{team.id}</span> {team.name}{eliminated ? " (out)" : ""}</div>
        </div>
        {offline && <span className="pill warn">offline</span>}
      </header>

      <nav className="tabs">
        {tabs.map(([k, label]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{label}</button>
        ))}
      </nav>

      <section className="content">
        {tab === "live" && <Live state={state} pid={pid!} now={now} refresh={refresh} onTeam={() => setTab("team")} />}
        {tab === "team" && <TeamCard team={team} you />}
        {tab === "bracket" && <Bracket winners={state.winners} activeGameId={state.current?.gameId} myTeam={me.teamId} />}
        {tab === "teams" && (
          <>
            <input className="input" placeholder="Search teams, QBs, coaches" value={query} onChange={(e) => setQuery(e.target.value)} />
            {TEAMS.filter((t) => {
              const q = query.toLowerCase();
              return !q || [t.name, t.qb, t.coach, t.conf, t.short, t.xfactor.name].join(" ").toLowerCase().includes(q);
            }).map((t) => (
              <TeamCard key={t.id} team={t} defaultOpen={false} you={t.id === me.teamId} />
            ))}
          </>
        )}
      </section>
    </main>
  );
}

function Live({ state, pid, now, refresh, onTeam }: { state: NonNullable<ReturnType<typeof useGame>["state"]>; pid: string; now: () => number; refresh: () => void; onTeam: () => void }) {
  const me = state.me.player!;
  const myTeam = TEAM_BY_ID[me.teamId];
  const cur = state.current;
  const [busy, setBusy] = useState(false);

  if (state.phase === "done" && state.champion) {
    const champ = TEAM_BY_ID[state.champion];
    return (
      <div className="card center-card" style={{ borderTopColor: champ.color }}>
        <div className="big-emoji">🏆</div>
        <h2>{champ.name} wins it all</h2>
        <p className="sub">{champ.id === me.teamId ? "That was YOUR team. Nice pitching." : "Thanks for playing!"}</p>
      </div>
    );
  }

  if (!cur) {
    const ready = resolveBracket(state.winners).filter((g) => g.teamA && g.teamB && !g.winner).length;
    return (
      <>
        <div className="card center-card" style={{ borderTopColor: myTeam.color }}>
          <div className="sub">You are pitching</div>
          <h2 className="hugeteam" style={{ color: myTeam.color }}>{myTeam.name}</h2>
          <p>No. {myTeam.id} seed · {myTeam.record} · {myTeam.conf}</p>
          <button className="btn primary" onClick={onTeam}>See your stats and pitch notes</button>
        </div>
        <p className="sub center-text">
          {state.phase === "lobby" ? "Waiting for the host to start. Study your team." : ready ? "Next matchup coming up. Get ready." : "Waiting for the next round."}
        </p>
      </>
    );
  }

  const game = resolveBracket(state.winners).find((g) => g.id === cur.gameId)!;
  const A = TEAM_BY_ID[game.teamA!];
  const B = TEAM_BY_ID[game.teamB!];
  const iAmA = me.id === cur.pitcherA;
  const iAmB = me.id === cur.pitcherB;
  const myTeamPlaying = me.teamId === A.id || me.teamId === B.id;
  const pitcherName = (id: string | null) => state.players.find((p) => p.id === id)?.name ?? "A volunteer";
  const pitching = (cur.stage === "pitch_a" && iAmA) || (cur.stage === "pitch_b" && iAmB);

  async function vote(pick: "a" | "b") {
    setBusy(true);
    await post("/api/vote", { pid, gameId: cur!.gameId, pick });
    await refresh();
    setBusy(false);
  }

  return (
    <>
      {(iAmA || iAmB) && cur.stage !== "result" && (
        <div className={`banner ${pitching ? "hot" : ""}`}>
          {pitching ? "YOU ARE PITCHING NOW" : "YOU ARE A PITCHER FOR THIS MATCHUP"}
        </div>
      )}
      {!iAmA && !iAmB && myTeamPlaying && cur.stage !== "result" && (
        <div className="banner">Your team is up. Help your pitcher out.</div>
      )}

      <div className="matchup">
        <div className="side" style={{ borderTopColor: A.color }}>
          <span className="seed" style={{ background: A.color }}>{A.id}</span>
          <strong>{A.name}</strong>
          <small>Pitcher: {pitcherName(cur.pitcherA)}</small>
        </div>
        <div className="vs">vs</div>
        <div className="side" style={{ borderTopColor: B.color }}>
          <span className="seed" style={{ background: B.color }}>{B.id}</span>
          <strong>{B.name}</strong>
          <small>Pitcher: {pitcherName(cur.pitcherB)}</small>
        </div>
      </div>

      {cur.stage === "intro" && <p className="sub center-text">{game.roundName}: {game.name}. Pitching starts soon.</p>}

      {(cur.stage === "pitch_a" || cur.stage === "pitch_b") && cur.timerEnd && (
        <>
          <p className="sub center-text">Now pitching: <b>{(cur.stage === "pitch_a" ? A : B).name}</b> ({pitcherName(cur.stage === "pitch_a" ? cur.pitcherA : cur.pitcherB)})</p>
          <Countdown endMs={cur.timerEnd} totalSec={cur.timerTotal ?? 90} now={now} />
        </>
      )}

      {cur.stage === "vote" && (
        <div className="votebox">
          <p className="sub center-text">{state.me.vote ? "Vote locked in. You can change it until the host closes voting." : "Who won the pitch?"}</p>
          <button disabled={busy} className={`votebtn ${state.me.vote === "a" ? "picked" : ""}`} style={{ background: A.color }} onClick={() => vote("a")}>
            {A.name}{state.me.vote === "a" ? "  ✓" : ""}
          </button>
          <button disabled={busy} className={`votebtn ${state.me.vote === "b" ? "picked" : ""}`} style={{ background: B.color }} onClick={() => vote("b")}>
            {B.name}{state.me.vote === "b" ? "  ✓" : ""}
          </button>
        </div>
      )}

      {cur.stage === "result" && cur.tally && (
        <div className="card center-card">
          <h3>Room votes</h3>
          <div className="tally">
            <span>{A.name} {cur.tally.a}</span>
            <span>{B.name} {cur.tally.b}</span>
          </div>
          <p className="sub">Waiting on the host to call it.</p>
        </div>
      )}

      {cur.stage !== "result" && <Compare a={A} b={B} />}
    </>
  );
}
