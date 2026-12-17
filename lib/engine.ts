import { resolveBracket, playableGames } from "./bracket";
import { freshCore, type Snapshot } from "./store";
import type { Core, Current, Player, PublicState, Stage } from "./types";

export function publicState(snap: Snapshot, pid: string | null, withCode = false): PublicState {
  const core: Core = snap.core ?? freshCore();
  const players = Object.values(snap.players)
    .sort((a, b) => a.joinedAt - b.joinedAt)
    .map((p) => ({ id: p.id, name: p.name, teamId: p.teamId }));

  let current: PublicState["current"] = null;
  let myVote: "a" | "b" | null = null;
  if (core.current) {
    const prefix = `${core.current.gameId}:`;
    let a = 0;
    let b = 0;
    let voted = 0;
    for (const [k, val] of Object.entries(snap.votes)) {
      if (!k.startsWith(prefix)) continue;
      voted++;
      if (val === "a") a++;
      else if (val === "b") b++;
    }
    current = {
      ...core.current,
      voted,
      tally: core.current.stage === "result" ? { a, b } : null,
    };
    if (pid) {
      const mv = snap.votes[`${prefix}${pid}`];
      if (mv === "a" || mv === "b") myVote = mv;
    }
  }

  const me = pid ? players.find((p) => p.id === pid) ?? null : null;
  return {
    v: snap.v,
    code: withCode ? core.code : undefined,
    serverNow: Date.now(),
    phase: core.phase,
    winners: core.winners,
    current,
    players,
    settings: core.settings,
    pickemUrl: core.pickemUrl,
    giftUrl: core.giftUrl ?? "",
    screen: core.screen,
    champion: core.champion,
    history: core.history,
    me: { vote: myVote, player: me },
  };
}

function pickPitcher(core: Core, players: Player[], teamId: number, avoid: string | null): string | null {
  const pool = players.filter((p) => p.teamId === teamId);
  if (!pool.length) return null;
  const candidates = pool.length > 1 && avoid ? pool.filter((p) => p.id !== avoid) : pool;
  const min = Math.min(...candidates.map((p) => core.pitchCount[p.id] ?? 0));
  const lowest = candidates.filter((p) => (core.pitchCount[p.id] ?? 0) === min);
  const pick = lowest[Math.floor(Math.random() * lowest.length)];
  return pick.id;
}

function bump(core: Core, id: string | null, d: number) {
  if (!id) return;
  core.pitchCount[id] = Math.max(0, (core.pitchCount[id] ?? 0) + d);
}

function setWinner(core: Core, gameId: string, side: "a" | "b"): string | null {
  const game = resolveBracket(core.winners).find((g) => g.id === gameId);
  if (!game) return "Unknown game";
  if (!game.teamA || !game.teamB) return "Game is not ready yet";
  if (game.winner) return "Game already decided";
  core.winners[gameId] = side === "a" ? game.teamA : game.teamB;
  core.history.push(gameId);
  if (core.current?.gameId === gameId) core.current = null;
  if (gameId === "final") {
    core.phase = "done";
    core.champion = core.winners[gameId];
  }
  return null;
}

const NEXT_STAGE: Record<Stage, Stage | null> = {
  intro: "pitch_a",
  pitch_a: "pitch_b",
  pitch_b: "vote",
  vote: "result",
  result: null,
};

export type HostBody = { action: string; [k: string]: any };

/** Applies a host action to core. Returns an error string or null. Mutates core. */
export function applyHostAction(core: Core, players: Player[], body: HostBody): string | null {
  switch (body.action) {
    case "start": {
      if (core.phase === "lobby") core.phase = "live";
      return null;
    }
    case "startGame": {
      if (core.phase === "done") return "Tournament is over";
      if (core.current) return "A game is already in progress";
      const ready = playableGames(core.winners);
      const game = body.gameId ? ready.find((g) => g.id === body.gameId) : ready[0];
      if (!game) return "No game is ready";
      core.phase = "live";
      const pa = pickPitcher(core, players, game.teamA!, null);
      const pb = pickPitcher(core, players, game.teamB!, null);
      bump(core, pa, 1);
      bump(core, pb, 1);
      core.current = { gameId: game.id, stage: "intro", pitcherA: pa, pitcherB: pb, timerEnd: null, timerTotal: null };
      return null;
    }
    case "redraw": {
      const cur = core.current;
      if (!cur) return "No game in progress";
      const game = resolveBracket(core.winners).find((g) => g.id === cur.gameId)!;
      bump(core, cur.pitcherA, -1);
      bump(core, cur.pitcherB, -1);
      cur.pitcherA = pickPitcher(core, players, game.teamA!, cur.pitcherA);
      cur.pitcherB = pickPitcher(core, players, game.teamB!, cur.pitcherB);
      bump(core, cur.pitcherA, 1);
      bump(core, cur.pitcherB, 1);
      return null;
    }
    case "next": {
      const cur = core.current;
      if (!cur) return "No game in progress";
      const next = NEXT_STAGE[cur.stage];
      if (!next) return "Pick a winner to continue";
      cur.stage = next;
      if (next === "pitch_a" || next === "pitch_b") {
        cur.timerTotal = core.settings.pitchSeconds;
        cur.timerEnd = Date.now() + core.settings.pitchSeconds * 1000;
      } else {
        cur.timerEnd = null;
        cur.timerTotal = null;
      }
      return null;
    }
    case "restartTimer": {
      const cur = core.current;
      if (!cur || (cur.stage !== "pitch_a" && cur.stage !== "pitch_b")) return "No pitch in progress";
      cur.timerTotal = core.settings.pitchSeconds;
      cur.timerEnd = Date.now() + core.settings.pitchSeconds * 1000;
      return null;
    }
    case "addTime": {
      const cur = core.current;
      if (!cur || !cur.timerEnd) return "No timer running";
      cur.timerEnd += 30000;
      cur.timerTotal = (cur.timerTotal ?? 0) + 30;
      return null;
    }
    case "decide": {
      const gameId = body.gameId || core.current?.gameId;
      if (!gameId) return "No game selected";
      if (body.side !== "a" && body.side !== "b") return "Bad side";
      return setWinner(core, gameId, body.side);
    }
    case "randomDecide": {
      const gameId = body.gameId || core.current?.gameId;
      if (!gameId) return "No game selected";
      return setWinner(core, gameId, Math.random() < 0.5 ? "a" : "b");
    }
    case "cancelGame": {
      if (core.current) {
        bump(core, core.current.pitcherA, -1);
        bump(core, core.current.pitcherB, -1);
      }
      core.current = null;
      return null;
    }
    case "undo": {
      const last = core.history.pop();
      if (!last) return "Nothing to undo";
      delete core.winners[last];
      core.current = null;
      core.champion = null;
      core.phase = "live";
      return null;
    }
    case "settings": {
      const s = Number(body.pitchSeconds);
      if (!Number.isFinite(s) || s < 10 || s > 600) return "Pitch time must be 10 to 600 seconds";
      core.settings.pitchSeconds = Math.round(s);
      return null;
    }
    case "pickem": {
      core.pickemUrl = String(body.url || "").trim().slice(0, 500);
      return null;
    }
    case "gift": {
      core.giftUrl = String(body.url || "").trim().slice(0, 800);
      return null;
    }
    case "screen": {
      if (!["auto", "bracket", "lobby", "pickem"].includes(body.screen)) return "Bad screen";
      core.screen = body.screen;
      return null;
    }
    default:
      return "Unknown action";
  }
}
