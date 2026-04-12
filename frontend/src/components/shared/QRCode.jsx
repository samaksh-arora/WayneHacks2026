import { QRCodeSVG } from "qrcode.react";

export default function QRCode({ value, size = 120, label }) {
  if (!value) return null;

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      )}
      <div className="bg-white dark:bg-white p-3 rounded-2xl inline-block">
        <QRCodeSVG
          value={value}
          size={size}
          bgColor="#ffffff"
          fgColor="#111111"
          level="M"
        />
      </div>
    </div>
  );
}
