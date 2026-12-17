import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import type { Player } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim().replace(/\s+/g, " ").slice(0, 24);
  if (!name) return NextResponse.json({ error: "Enter your name" }, { status: 400 });

  const core = await store.ensureCore();
  const code = String(body.code || "").trim();

  // Rejoin: keep the same team, allow renaming
  if (body.id) {
    const existing = await store.getPlayer(String(body.id));
    if (existing) {
      const updated: Player = { ...existing, name };
      await store.addPlayer(updated);
      return NextResponse.json({ player: updated });
    }
  }

  if (code !== core.code) return NextResponse.json({ error: "Wrong game code. Check the TV." }, { status: 400 });

  const id = crypto.randomUUID().slice(0, 8);
  const seq = await store.nextSeq();
  const teamId = core.order[(seq - 1) % core.order.length];
  const player: Player = { id, name, teamId, joinedAt: Date.now() };
  await store.addPlayer(player);
  return NextResponse.json({ player });
}
