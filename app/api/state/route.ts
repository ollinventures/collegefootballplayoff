import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { publicState } from "@/lib/engine";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const pid = req.nextUrl.searchParams.get("pid");
  const clientV = req.nextUrl.searchParams.get("v");
  const snap = await store.snapshot();
  const state = publicState(snap, pid);
  const res =
    clientV !== null && Number(clientV) === snap.v && state.current?.timerEnd == null
      ? { unchanged: true, v: snap.v, serverNow: state.serverNow }
      : state;
  return NextResponse.json(res, { headers: { "Cache-Control": "no-store" } });
}
