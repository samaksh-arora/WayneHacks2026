import { QRCodeSVG } from "qrcode.react";

export default function QRCode({ value, size = 200, label }) {
  if (!value) return null;

  return (
    <div style={{
      display: "inline-flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 12,
    }}>
      <div style={{
        background: "#fff",
        padding: 16,
        borderRadius: 12,
        lineHeight: 0,
      }}>
        <QRCodeSVG
          value={value}
          size={size}
          bgColor="#ffffff"
          fgColor="#0a0a0a"
          level="M"
        />
      </div>
      {label && (
        <span style={{
          color: "#555",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: "uppercase",
        }}>
          {label}
        </span>
      )}
    </div>
  );
}
