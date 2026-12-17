import { NextRequest, NextResponse } from "next/server";
import { store, usingRedis } from "@/lib/store";
import { publicState } from "@/lib/engine";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const pid = req.nextUrl.searchParams.get("pid");
  const clientV = req.nextUrl.searchParams.get("v");
  const withCode = req.nextUrl.searchParams.get("screen") === "1";
  const fresh = req.nextUrl.searchParams.get("fresh") === "1";
  let snap = await store.snapshot(fresh);
  if (!snap.core) {
    await store.ensureCore();
    snap = await store.snapshot();
  }
  const state = publicState(snap, pid, withCode);
  if (!usingRedis) state.noRedis = true;
  const res =
    clientV !== null && Number(clientV) === snap.v && state.current?.timerEnd == null
      ? { unchanged: true, v: snap.v, serverNow: state.serverNow }
      : state;
  return NextResponse.json(res, { headers: { "Cache-Control": "no-store" } });
}
