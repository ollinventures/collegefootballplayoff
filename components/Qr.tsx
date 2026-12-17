"use client";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

export function useOrigin() {
  const [o, setO] = useState("");
  useEffect(() => setO(window.location.origin), []);
  return o;
}

export default function Qr({ value, size = 220, label }: { value: string; size?: number; label?: string }) {
  if (!value) return null;
  return (
    <div className="qr">
      <div className="qr-box">
        <QRCodeSVG value={value} size={size} level="M" marginSize={2} bgColor="#ffffff" fgColor="#000000" />
      </div>
      {label && <div className="qr-label">{label}</div>}
    </div>
  );
}
