"use client";
import { useState } from "react";
import type { Team } from "@/lib/teams";

export default function TeamCard({ team, defaultOpen = true, you }: { team: Team; defaultOpen?: boolean; you?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card team" style={{ borderTopColor: team.color }}>
      <button className="team-head" onClick={() => setOpen(!open)}>
        <span className="seedbig" style={{ background: team.color }}>{team.id}</span>
        <span className="team-title">
          <strong>{team.name}</strong>
          <small>{team.record} · {team.conf}</small>
        </span>
        {you && <span className="you">YOUR TEAM</span>}
        <span className="chev">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="team-body">
          <div className="kv">
            <div><span>Coach</span>{team.coach}</div>
            <div><span>QB</span>{team.qb}</div>
            <div><span>X-factor</span>{team.xfactor.name} ({team.xfactor.pos})</div>
            <div><span>SP+ title odds</span>{team.spOdds}%</div>
          </div>
          <div className="xline">{team.xfactor.name}: {team.xfactor.line}</div>
          <h4>Key stats</h4>
          <ul className="stats">
            {team.stats.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
          <h4>Why {team.name} wins it all</h4>
          <ul className="stats">
            {team.caseFor.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
          <h4>What could go wrong</h4>
          <p className="concern">{team.concern}</p>
        </div>
      )}
    </div>
  );
}
