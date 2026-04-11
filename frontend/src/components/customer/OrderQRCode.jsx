import QRCode from "../shared/QRCode";

export default function OrderQRCode({ order }) {
  if (!order?.qr_code_token) return null;

  return (
    <QRCode
      value={order.qr_code_token}
      size={200}
      label="Show this to your driver"
    />
  );
}
