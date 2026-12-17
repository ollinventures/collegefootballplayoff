"use client";
import { DEFAULT_PICKEM_URL, DEFAULT_GIFT_URL } from "@/lib/config";
import { useGame } from "@/lib/client";
import { TEAM_BY_ID } from "@/lib/teams";
import { resolveBracket } from "@/lib/bracket";
import Bracket from "@/components/Bracket";
import Compare from "@/components/Compare";
import Countdown from "@/components/Countdown";
import Qr, { useOrigin } from "@/components/Qr";
import HostBar from "@/components/HostBar";
import type { PublicState } from "@/lib/types";

export default function Screen() {
  const { state, now, refresh } = useGame(null, 1000, true);
  const origin = useOrigin();
  if (!state) return <main className="screen"><h1 className="title">Loading...</h1></main>;
  return (
    <>
      <Content state={state} now={now} origin={origin} />
      <HostBar state={state} refresh={refresh} />
    </>
  );
}

function Content({ state, now, origin }: { state: PublicState; now: () => number; origin: string }) {
  const code = state.code || "";
  const joinUrl = origin ? `${origin}/play` : "";
  const host = origin.replace(/^https?:\/\//, "");
  const cur = state.current;
  const showLobby = state.screen === "lobby" || (state.phase === "lobby" && state.screen === "auto");
  const showBracket = state.screen === "bracket";
  const pickem = state.pickemUrl || DEFAULT_PICKEM_URL;
  const gift = state.giftUrl || DEFAULT_GIFT_URL;
  const TwoQrs = ({ size, font }: { size: number; font: number }) => (
    <div style={{ display: "flex", gap: 160, justifyContent: "center", alignItems: "flex-start", margin: "16px 0" }}>
      <div style={{ textAlign: "center", maxWidth: size + 120 }}>
        <Qr value={pickem} size={size} />
        <div style={{ fontSize: font, fontWeight: 800, marginTop: 14, lineHeight: 1.15 }}>Fill out your bracket and join our ESPN group</div>
      </div>
      {gift && (
        <div style={{ textAlign: "center", maxWidth: size + 120 }}>
          <Qr value={gift} size={size} />
          <div style={{ fontSize: font, fontWeight: 800, marginTop: 14, lineHeight: 1.15 }}>Donate a gift to our local hospital</div>
        </div>
      )}
    </div>
  );

  const pname = (id: string | null) => state.players.find((p) => p.id === id)?.name ?? "Volunteer";

  if (state.screen === "pickem") {
    return (
      <main className="screen center">
        <h1 className="title xl" style={{ fontSize: 76, margin: 0 }}>Before we kick off</h1>
        <TwoQrs size={470} font={36} />
      </main>
    );
  }

  if (state.phase === "done" && state.champion && state.screen === "auto") {
    const c = TEAM_BY_ID[state.champion];
    return (
      <main className="screen center" style={{ background: `radial-gradient(circle at 50% 30%, ${c.color}66, #0b1020 70%)` }}>
        <div className="trophy">🏆</div>
        <div className="sub xl">National Champion</div>
        <h1 className="champ" style={{ color: "#fff" }}>{c.name}</h1>
        <div className="sub xl">Pitched by {state.players.filter((p) => p.teamId === c.id).map((p) => p.name).join(", ") || "the room"}</div>
        <TwoQrs size={280} font={26} />
        <p className="sub xl">Join our ESPN group{gift ? " and donate a gift to the hospital" : ""}</p>
      </main>
    );
  }

  if (showLobby) {
    return (
      <main className="screen lobby">
        {state.noRedis && <div style={{position:"fixed",top:0,left:0,right:0,background:"#b91c1c",color:"#fff",padding:"10px 16px",zIndex:50,fontWeight:700,textAlign:"center"}}>Database not connected. Codes will not work. In Vercel add Upstash Redis (Storage tab) to this project, then redeploy.</div>}
        <div className="lobby-left">
          <h1 className="title xl">CFP Pitch Competition</h1>
          <p className="sub xl">Go to <b>{host}/play</b> or scan the QR code</p>
          <div className="codebox">
            <div className="codelabel">Game code</div>
            <div className="code">{code}</div>
          </div>
          <div className="players">
            {state.players.map((p) => (
              <span key={p.id} className="chip">{p.name}</span>
            ))}
          </div>
          <p className="count">{state.players.length} joined</p>
        </div>
        <div className="lobby-right">
          <Qr value={joinUrl} size={340} label={`Game code ${code}`} />
        </div>
      </main>
    );
  }

  if (!cur || showBracket) {
    const ready = resolveBracket(state.winners).find((g) => g.teamA && g.teamB && !g.winner);
    return (
      <main className="screen">
        <div className="screen-top">
          <h1 className="title lg">Playoff bracket</h1>
          {ready && !showBracket && (
            <div className="upnext">Up next: {TEAM_BY_ID[ready.teamA!].name} vs {TEAM_BY_ID[ready.teamB!].name}</div>
          )}
        </div>
        <div className="screen-bracket"><Bracket winners={state.winners} activeGameId={cur?.gameId} big /></div>
        <div className="corner-qr"><Qr value={joinUrl} size={110} label={`Late? Code ${code}`} /></div>
      </main>
    );
  }

  const game = resolveBracket(state.winners).find((g) => g.id === cur.gameId)!;
  const A = TEAM_BY_ID[game.teamA!];
  const B = TEAM_BY_ID[game.teamB!];
  const total = Math.max(1, state.players.length);
  const pitchingTeam = cur.stage === "pitch_a" ? A : cur.stage === "pitch_b" ? B : null;

  return (
    <main className="screen">
      <div className="screen-top">
        <div className="roundtag">{game.roundName}{game.round > 0 ? `: ${game.name}` : ""}</div>
      </div>

      <div className="arena">
        <div className={`team-panel ${pitchingTeam?.id === A.id ? "spot" : ""} ${cur.stage === "result" && cur.tally && cur.tally.a > cur.tally.b ? "winner" : ""}`} style={{ borderColor: A.color }}>
          <div className="seedhuge" style={{ background: A.color }}>{A.id}</div>
          <h2>{A.name}</h2>
          <div className="who">Team picks who pitches</div>
          <div className="rec">{A.record} · {A.conf}</div>
        </div>

        <div className="center-col">
          {cur.stage === "intro" && <div className="status">Get ready</div>}
          {pitchingTeam && cur.timerEnd && (
            <>
              <div className="status">Now pitching: {pitchingTeam.name}</div>
              <Countdown endMs={cur.timerEnd} totalSec={cur.timerTotal ?? 90} now={now} big />
            </>
          )}
          {cur.stage === "vote" && (
            <>
              <div className="status">Vote on your phone</div>
              <div className="votes-in">{cur.voted} / {total} votes in</div>
              <Qr value={joinUrl} size={150} />
            </>
          )}
          {cur.stage === "result" && cur.tally && (
            <>
              <div className="status">The room has spoken</div>
              <div className="tallybars">
                <div className="tb">
                  <div className="num">{cur.tally.a}</div>
                  <div className="barv"><div style={{ height: `${(cur.tally.a / Math.max(1, cur.tally.a + cur.tally.b)) * 100}%`, background: A.color }} /></div>
                </div>
                <div className="tb">
                  <div className="num">{cur.tally.b}</div>
                  <div className="barv"><div style={{ height: `${(cur.tally.b / Math.max(1, cur.tally.a + cur.tally.b)) * 100}%`, background: B.color }} /></div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className={`team-panel ${pitchingTeam?.id === B.id ? "spot" : ""} ${cur.stage === "result" && cur.tally && cur.tally.b > cur.tally.a ? "winner" : ""}`} style={{ borderColor: B.color }}>
          <div className="seedhuge" style={{ background: B.color }}>{B.id}</div>
          <h2>{B.name}</h2>
          <div className="who">Team picks who pitches</div>
          <div className="rec">{B.record} · {B.conf}</div>
        </div>
      </div>

      {cur.stage !== "result" && cur.stage !== "vote" && <Compare a={A} b={B} big />}
    </main>
  );
}
