"use client";
import { useEffect, useState } from "react";
import Screen from "./screen/page";

// The site root IS the TV screen (game code + QR). Phones that land here are sent to the join page.
export default function Home() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.innerWidth < 700) {
      window.location.replace("/play" + window.location.search);
    } else {
      setReady(true);
    }
  }, []);
  if (!ready) return <main className="screen" />;
  return <Screen />;
}
