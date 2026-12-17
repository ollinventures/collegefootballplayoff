"use client";
import type { Team } from "@/lib/teams";

export default function Compare({ a, b, big }: { a: Team; b: Team; big?: boolean }) {
  const rows: [string, string, string][] = [
    ["Record", a.record, b.record],
    ["Conference", a.conf, b.conf],
    ["Coach", a.coach, b.coach],
    ["QB", a.qb, b.qb],
    ["X-factor", `${a.xfactor.name} (${a.xfactor.pos})`, `${b.xfactor.name} (${b.xfactor.pos})`],
    ["SP+ title odds", `${a.spOdds}%`, `${b.spOdds}%`],
  ];
  return (
    <div className={`compare ${big ? "big" : ""}`}>
      <div className="cmp-head">
        <div style={{ background: a.color }}>{a.id} {a.name}</div>
        <div style={{ background: b.color }}>{b.id} {b.name}</div>
      </div>
      {rows.map(([k, x, y]) => (
        <div className="cmp-row" key={k}>
          <div>{x}</div>
          <div className="cmp-k">{k}</div>
          <div>{y}</div>
        </div>
      ))}
      <div className="cmp-stats">
        <ul>{a.stats.map((s, i) => <li key={i}>{s}</li>)}</ul>
        <ul>{b.stats.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </div>
    </div>
  );
}
