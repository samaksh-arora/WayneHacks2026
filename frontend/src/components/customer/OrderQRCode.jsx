import { QRCodeSVG } from "qrcode.react";

export default function OrderQRCode({ order, label = "Scan to confirm pickup/delivery" }) {
  const value = order?.qr_code_token ?? order?.id;
  if (!value) return null;

  return (
    <div className="space-y-2">
      {label && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      )}
      <div className="bg-white dark:bg-white p-3 rounded-2xl inline-block">
        <QRCodeSVG
          value={value}
          size={120}
          bgColor="#ffffff"
          fgColor="#111111"
          level="M"
        />
      </div>
    </div>
  );
}
