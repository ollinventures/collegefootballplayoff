import Link from "next/link";

export default function Home() {
  return (
    <main className="wrap center">
      <h1 className="title">CFP Pitch Competition</h1>
      <p className="sub">Make the case for your playoff team. The room votes. Winners advance.</p>
      <div className="stack">
        <Link className="btn primary lg" href="/play">Join the game (phones)</Link>
        <Link className="btn lg" href="/screen">Big screen</Link>
        <Link className="btn lg" href="/host">Host controls</Link>
      </div>
    </main>
  );
}
