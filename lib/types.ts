import type { Winners } from "./bracket";

export type Stage = "intro" | "pitch_a" | "pitch_b" | "vote" | "result";

export type Player = { id: string; name: string; teamId: number; joinedAt: number };

export type Current = {
  gameId: string;
  stage: Stage;
  pitcherA: string | null; // player id
  pitcherB: string | null;
  timerEnd: number | null; // epoch ms (server clock)
  timerTotal: number | null; // seconds
};

export type Core = {
  code: string;
  phase: "lobby" | "live" | "done";
  order: number[]; // shuffled seed order used for round-robin team assignment
  winners: Winners;
  history: string[];
  current: Current | null;
  pitchCount: Record<string, number>;
  settings: { pitchSeconds: number };
  pickemUrl: string;
  giftUrl: string;
  screen: "auto" | "bracket" | "lobby" | "pickem";
  champion: number | null;
};

export type PublicPlayer = { id: string; name: string; teamId: number };

export type PublicState = {
  v: number;
  code?: string;
  noRedis?: boolean;
  serverNow: number;
  phase: Core["phase"];
  winners: Winners;
  current: (Current & { voted: number; tally: { a: number; b: number } | null }) | null;
  players: PublicPlayer[];
  settings: Core["settings"];
  pickemUrl: string;
  giftUrl: string;
  screen: Core["screen"];
  champion: number | null;
  history: string[];
  me: { vote: "a" | "b" | null; player: PublicPlayer | null };
  unchanged?: boolean;
};
