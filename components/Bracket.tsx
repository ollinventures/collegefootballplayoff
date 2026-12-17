"use client";
import { GAMES, ROUND_NAMES, resolveBracket, type ResolvedGame, type Winners, type Source } from "@/lib/bracket";
import { TEAM_BY_ID } from "@/lib/teams";

const SRC_LABEL: Record<string, string> = {
  r1a: "8/9", r1b: "5/12", r1c: "6/11", r1d: "7/10",
  qf1: "Peach", qf2: "Rose", qf3: "Cotton", qf4: "Fiesta", sf1: "SF 1", sf2: "SF 2",
};

function slotLabel(s: Source) {
  return "win" in s ? `Winner ${SRC_LABEL[s.win] ?? s.win}` : `No. ${s.seed}`;
}

function Slot({ team, label, won, lost, mine }: { team: number | null; label: string; won: boolean; lost: boolean; mine: boolean }) {
  const t = team ? TEAM_BY_ID[team] : null;
  return (
    <div className={`slot ${won ? "won" : ""} ${lost ? "lost" : ""} ${mine ? "mine" : ""}`} style={t ? { borderLeftColor: t.color } : undefined}>
      {t ? (
        <>
          <span className="seed">{t.id}</span>
          <span className="tname">{t.name}</span>
        </>
      ) : (
        <span className="tbd">{label}</span>
      )}
    </div>
  );
}

export default function Bracket({
  winners,
  activeGameId,
  myTeam,
  big,
}: {
  winners: Winners;
  activeGameId?: string | null;
  myTeam?: number | null;
  big?: boolean;
}) {
  const games = resolveBracket(winners);
  const byRound: ResolvedGame[][] = [0, 1, 2, 3].map((r) => games.filter((g) => g.round === r));
  return (
    <div className={`bracket ${big ? "big" : ""}`}>
      {byRound.map((col, i) => (
        <div className="bcol" key={i}>
          <div className="bhead">{ROUND_NAMES[i]}</div>
          <div className="bgames">
            {col.map((g) => {
              const def = GAMES.find((d) => d.id === g.id)!;
              return (
                <div className={`bgame ${activeGameId === g.id ? "active" : ""}`} key={g.id}>
                  {g.round > 0 && <div className="bname">{g.name}</div>}
                  <Slot team={g.teamA} label={slotLabel(def.a)} won={g.winner === g.teamA && !!g.winner} lost={!!g.winner && g.winner !== g.teamA} mine={!!myTeam && g.teamA === myTeam} />
                  <Slot team={g.teamB} label={slotLabel(def.b)} won={g.winner === g.teamB && !!g.winner} lost={!!g.winner && g.winner !== g.teamB} mine={!!myTeam && g.teamB === myTeam} />
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
