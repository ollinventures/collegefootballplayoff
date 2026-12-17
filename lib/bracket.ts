// 12-team CFP bracket structure and helpers.

export type Source = { seed: number } | { win: string };
export type GameDef = { id: string; round: number; roundName: string; name: string; a: Source; b: Source };

export const GAMES: GameDef[] = [
  { id: "r1a", round: 0, roundName: "First Round", name: "No. 8 vs No. 9", a: { seed: 8 }, b: { seed: 9 } },
  { id: "r1b", round: 0, roundName: "First Round", name: "No. 5 vs No. 12", a: { seed: 5 }, b: { seed: 12 } },
  { id: "r1c", round: 0, roundName: "First Round", name: "No. 6 vs No. 11", a: { seed: 6 }, b: { seed: 11 } },
  { id: "r1d", round: 0, roundName: "First Round", name: "No. 7 vs No. 10", a: { seed: 7 }, b: { seed: 10 } },
  { id: "qf1", round: 1, roundName: "Quarterfinal", name: "Peach Bowl", a: { seed: 1 }, b: { win: "r1a" } },
  { id: "qf2", round: 1, roundName: "Quarterfinal", name: "Rose Bowl", a: { seed: 4 }, b: { win: "r1b" } },
  { id: "qf3", round: 1, roundName: "Quarterfinal", name: "Cotton Bowl", a: { seed: 3 }, b: { win: "r1c" } },
  { id: "qf4", round: 1, roundName: "Quarterfinal", name: "Fiesta Bowl", a: { seed: 2 }, b: { win: "r1d" } },
  { id: "sf1", round: 2, roundName: "Semifinal", name: "Semifinal 1", a: { win: "qf1" }, b: { win: "qf2" } },
  { id: "sf2", round: 2, roundName: "Semifinal", name: "Semifinal 2", a: { win: "qf3" }, b: { win: "qf4" } },
  { id: "final", round: 3, roundName: "National Championship", name: "National Championship", a: { win: "sf1" }, b: { win: "sf2" } },
];

export const ROUND_NAMES = ["First Round", "Quarterfinals", "Semifinals", "Championship"];

export type Winners = Record<string, number>;

export type ResolvedGame = GameDef & { teamA: number | null; teamB: number | null; winner: number | null };

function resolveSource(s: Source, winners: Winners): number | null {
  if ("seed" in s) return s.seed;
  return winners[s.win] ?? null;
}

export function resolveBracket(winners: Winners): ResolvedGame[] {
  return GAMES.map((g) => ({
    ...g,
    teamA: resolveSource(g.a, winners),
    teamB: resolveSource(g.b, winners),
    winner: winners[g.id] ?? null,
  }));
}

export function playableGames(winners: Winners): ResolvedGame[] {
  return resolveBracket(winners).filter((g) => g.teamA && g.teamB && !g.winner);
}

export function gameById(id: string, winners: Winners): ResolvedGame | undefined {
  return resolveBracket(winners).find((g) => g.id === id);
}
