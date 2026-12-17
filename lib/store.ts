import { DEFAULT_PICKEM_URL, DEFAULT_GIFT_URL } from "./config";
import { Redis } from "@upstash/redis";
import type { Core, Player } from "./types";

const K = { core: "cfp:core", players: "cfp:players", votes: "cfp:votes", v: "cfp:v", seq: "cfp:seq" };

export type Snapshot = {
  core: Core | null;
  players: Record<string, Player>;
  votes: Record<string, string>; // key: `${gameId}:${playerId}` -> "a" | "b"
  v: number;
};

export function newCode(): string {
  return String(1000 + Math.floor(Math.random() * 9000));
}

export function freshCore(code?: string): Core {
  const order = Array.from({ length: 12 }, (_, i) => i + 1);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    code: code || newCode(),
    phase: "lobby",
    order,
    winners: {},
    history: [],
    current: null,
    pitchCount: {},
    settings: { pitchSeconds: 90 },
    pickemUrl: DEFAULT_PICKEM_URL,
    giftUrl: DEFAULT_GIFT_URL,
    screen: "pickem",
    champion: null,
  };
}

export interface Store {
  snapshot(fresh?: boolean): Promise<Snapshot>;
  ensureCore(): Promise<Core>;
  setCore(core: Core): Promise<void>;
  addPlayer(p: Player): Promise<void>;
  removePlayer(id: string): Promise<void>;
  getPlayer(id: string): Promise<Player | null>;
  nextSeq(): Promise<number>;
  setVote(gameId: string, pid: string, pick: "a" | "b"): Promise<void>;
  reset(keepPlayers: boolean, code?: string): Promise<void>;
}

/* ---------- In-memory store (local dev, or if Redis env vars are missing) ---------- */
type Mem = { core: Core | null; players: Record<string, Player>; votes: Record<string, string>; v: number; seq: number };
const g = globalThis as unknown as { __cfpMem?: Mem };
function mem(): Mem {
  if (!g.__cfpMem) g.__cfpMem = { core: null, players: {}, votes: {}, v: 0, seq: 0 };
  return g.__cfpMem;
}

const memoryStore: Store = {
  async snapshot() {
    const m = mem();
    return { core: m.core, players: { ...m.players }, votes: { ...m.votes }, v: m.v };
  },
  async ensureCore() {
    const m = mem();
    if (!m.core) m.core = freshCore();
    return m.core;
  },
  async setCore(core) {
    const m = mem();
    m.core = core;
    m.v++;
  },
  async addPlayer(p) {
    const m = mem();
    m.players[p.id] = p;
    m.v++;
  },
  async removePlayer(id) {
    const m = mem();
    delete m.players[id];
    m.v++;
  },
  async getPlayer(id) {
    return mem().players[id] ?? null;
  },
  async nextSeq() {
    const m = mem();
    return ++m.seq;
  },
  async setVote(gameId, pid, pick) {
    const m = mem();
    m.votes[`${gameId}:${pid}`] = pick;
    m.v++;
  },
  async reset(keepPlayers, code) {
    const m = mem();
    m.core = freshCore(code);
    m.votes = {};
    if (!keepPlayers) {
      m.players = {};
      m.seq = 0;
    }
    m.v++;
  },
};

/* ---------- Upstash Redis store ---------- */
function makeRedisStore(redis: Redis): Store {
  let cache: { at: number; snap: Snapshot } | null = null;
  const bust = () => {
    cache = null;
  };
  return {
    async snapshot(fresh?: boolean) {
      if (!fresh && cache && Date.now() - cache.at < 600) return cache.snap;
      const res = await redis
        .pipeline()
        .get(K.core)
        .hgetall(K.players)
        .hgetall(K.votes)
        .get(K.v)
        .exec();
      const snap: Snapshot = {
        core: (res[0] as Core | null) ?? null,
        players: (res[1] as Record<string, Player> | null) ?? {},
        votes: (res[2] as Record<string, string> | null) ?? {},
        v: Number(res[3] ?? 0),
      };
      cache = { at: Date.now(), snap };
      return snap;
    },
    async ensureCore() {
      await redis.set(K.core, freshCore(), { nx: true });
      const core = (await redis.get(K.core)) as Core;
      bust();
      return core;
    },
    async setCore(core) {
      await redis.pipeline().set(K.core, core).incr(K.v).exec();
      bust();
    },
    async addPlayer(p) {
      await redis.pipeline().hset(K.players, { [p.id]: p }).incr(K.v).exec();
      bust();
    },
    async removePlayer(id) {
      await redis.pipeline().hdel(K.players, id).incr(K.v).exec();
      bust();
    },
    async getPlayer(id) {
      return ((await redis.hget(K.players, id)) as Player | null) ?? null;
    },
    async nextSeq() {
      return await redis.incr(K.seq);
    },
    async setVote(gameId, pid, pick) {
      await redis.pipeline().hset(K.votes, { [`${gameId}:${pid}`]: pick }).incr(K.v).exec();
      bust();
    },
    async reset(keepPlayers, code) {
      const p = redis.pipeline().set(K.core, freshCore(code)).del(K.votes).incr(K.v);
      if (!keepPlayers) p.del(K.players).del(K.seq);
      await p.exec();
      bust();
    },
  };
}

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const usingRedis = Boolean(url && token);
export const store: Store = usingRedis ? makeRedisStore(new Redis({ url: url!, token: token! })) : memoryStore;
