import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { applyHostAction } from "@/lib/engine";

export const dynamic = "force-dynamic";

function authorized(pin: unknown): boolean {
  const required = process.env.HOST_PIN;
  if (!required) return true;
  return String(pin ?? "") === required;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (!authorized(body.pin)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });

  // Check-only call used by the PIN gate
  if (body.action === "ping") return NextResponse.json({ ok: true });

  if (body.action === "reset") {
    const keep = Boolean(body.keepPlayers);
    const old = keep ? await store.ensureCore() : null;
    await store.reset(keep, old?.code);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "kick") {
    await store.removePlayer(String(body.id));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "setTeam") {
    const p = await store.getPlayer(String(body.id));
    const teamId = Number(body.teamId);
    if (!p || !(teamId >= 1 && teamId <= 12)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
    await store.addPlayer({ ...p, teamId });
    return NextResponse.json({ ok: true });
  }

  const core = structuredClone(await store.ensureCore());
  const snap = await store.snapshot();
  const error = applyHostAction(core, Object.values(snap.players), body);
  if (error) return NextResponse.json({ error }, { status: 400 });
  await store.setCore(core);
  return NextResponse.json({ ok: true });
}
