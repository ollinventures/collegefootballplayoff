import { resolveBracket } from "./bracket";
import { TEAM_BY_ID } from "./teams";
import type { PublicState } from "./types";

export type Action = { label: string; body: Record<string, unknown>; primary?: boolean };

const NEXT_LABEL: Record<string, string> = {
  intro: "Start first pitch",
  pitch_a: "Start second pitch",
  pitch_b: "Open voting",
  vote: "Close voting and reveal",
};

/** The buttons the host needs right now, in order. The first primary one is also triggered by the space bar. */
export function hostActions(state: PublicState): Action[] {
  if (state.screen === "pickem") return [{ label: "Show game code", body: { action: "screen", screen: "auto" }, primary: true }];
  if (state.phase === "done") return [];
  if (state.phase === "lobby") return [{ label: "Start tournament", body: { action: "start" }, primary: true }];

  const games = resolveBracket(state.winners);
  const cur = state.current;

  if (!cur) {
    const ready = games.filter((g) => g.teamA && g.teamB && !g.winner);
    return ready.slice(0, 2).map((g, i) => ({
      label: `${i === 0 ? "Next: " : ""}${TEAM_BY_ID[g.teamA!].name} vs ${TEAM_BY_ID[g.teamB!].name}`,
      body: { action: "startGame", gameId: g.id },
      primary: i === 0,
    }));
  }

  const game = games.find((g) => g.id === cur.gameId)!;
  const A = TEAM_BY_ID[game.teamA!];
  const B = TEAM_BY_ID[game.teamB!];

  if (cur.stage !== "result") {
    const out: Action[] = [{ label: NEXT_LABEL[cur.stage], body: { action: "next" }, primary: true }];
    if (cur.timerEnd) out.push({ label: "+30s", body: { action: "addTime" } });
    return out;
  }

  const t = cur.tally ?? { a: 0, b: 0 };
  return [
    { label: `${A.name} advances`, body: { action: "decide", side: "a" }, primary: t.a > t.b },
    { label: `${B.name} advances`, body: { action: "decide", side: "b" }, primary: t.b > t.a },
  ];
}
