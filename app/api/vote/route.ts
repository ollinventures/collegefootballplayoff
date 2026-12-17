import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const pid = String(body.pid || "");
  const pick = body.pick;
  if (pick !== "a" && pick !== "b") return NextResponse.json({ error: "Bad vote" }, { status: 400 });

  const player = await store.getPlayer(pid);
  if (!player) return NextResponse.json({ error: "Join the game first" }, { status: 403 });

  const snap = await store.snapshot();
  const cur = snap.core?.current;
  if (!cur || cur.stage !== "vote" || cur.gameId !== body.gameId) {
    return NextResponse.json({ error: "Voting is not open" }, { status: 409 });
  }
  await store.setVote(cur.gameId, pid, pick);
  return NextResponse.json({ ok: true });
}
