import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import OrderTimeline from "../../components/shared/OrderTimeline";
import StatusUpdater from "../../components/driver/StatusUpdater";
import QRScanner from "../../components/driver/QRScanner";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { formatPrice } from "../../utils/orderHelpers";
import {
  ArrowLeftIcon,
  MapPinIcon,
  CalendarIcon,
  WeightIcon,
  FileTextIcon,
  DollarSignIcon,
  CameraIcon,
} from "../../components/shared/Icons";

// ── Helpers ──────────────────────────────────────────────────────────

function formatPickupTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return isToday
    ? `Today at ${time}`
    : `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${time}`;
}

const STATUS_META = {
  scheduled: {
    label: "Scheduled",
    color: "#60A5FA",
    bg: "rgba(96,165,250,0.1)",
    border: "rgba(96,165,250,0.2)",
  },
  picked_up: {
    label: "Picked Up",
    color: "#818CF8",
    bg: "rgba(129,140,248,0.1)",
    border: "rgba(129,140,248,0.2)",
  },
  at_laundromat: {
    label: "At Laundromat",
    color: "#C084FC",
    bg: "rgba(192,132,252,0.1)",
    border: "rgba(192,132,252,0.2)",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    color: "#FB923C",
    bg: "rgba(251,146,60,0.1)",
    border: "rgba(251,146,60,0.2)",
  },
  delivered: {
    label: "Delivered",
    color: "#34D399",
    bg: "rgba(52,211,153,0.1)",
    border: "rgba(52,211,153,0.2)",
  },
};

// ── Design tokens ────────────────────────────────────────────────────
const GLASS = {
  background: "rgba(255,255,255,0.04)",
  backdropFilter: "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 20,
};

// ── Sub-component: detail row ────────────────────────────────────────

function DetailRow({ Icon, label, value, highlight }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "13px 0",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <Icon size={14} style={{ color: "#555" }} />
        <span className="data-label" style={{ textTransform: "none", letterSpacing: "0" }}>
          {label}
        </span>
      </div>
      <span
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: highlight ? "#34D399" : "#FFFFFF",
          textAlign: "right",
          lineHeight: 1.4,
        }}
      >
        {value}
      </span>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────

export default function DriverOrderDetail() {
  const { orderId } = useParams();
  const { orders, loading, updateOrderStatus } = useOrders();
  const navigate = useNavigate();
  const [scannerOpen, setScannerOpen] = useState(false);

  const order = orders.find((o) => o.id === orderId);

  if (loading) return <LoadingSpinner />;

  if (!order) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "72px 0",
          gap: 14,
        }}
      >
        <p style={{ fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>Order not found</p>
        <button
          onClick={() => navigate("/driver")}
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: "#276EF1",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  if (scannerOpen) {
    return (
      <QRScanner
        onMatch={() => setScannerOpen(false)}
        onCancel={() => setScannerOpen(false)}
      />
    );
  }

  async function handleStatusUpdate(id, status) {
    await updateOrderStatus(id, status);
  }

  const meta = STATUS_META[order.status] ?? STATUS_META.scheduled;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* ── Back button ──────────────────────────────────────────── */}
      <button
        onClick={() => navigate("/driver")}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#888",
          fontSize: 13,
          fontWeight: 600,
          padding: "4px 0",
          letterSpacing: "0.01em",
          alignSelf: "flex-start",
          transition: "color 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "#888")}
      >
        <ArrowLeftIcon size={16} />
        Dashboard
      </button>

      {/* ── Customer header ───────────────────────────────────────── */}
      <div style={GLASS}>
        <div
          style={{
            padding: "20px",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: "-0.4px",
                margin: 0,
                marginBottom: 8,
              }}
            >
              {order.customer_name ?? "Customer"}
            </h1>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                color: "#888",
              }}
            >
              <MapPinIcon size={13} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 500 }}>{order.pickup_address}</span>
            </div>
          </div>

          {/* Status pill */}
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: meta.color,
              background: meta.bg,
              border: `1px solid ${meta.border}`,
              borderRadius: 100,
              padding: "5px 12px",
              flexShrink: 0,
              letterSpacing: "0.04em",
            }}
          >
            {meta.label}
          </span>
        </div>
      </div>

      {/* ── Progress timeline ─────────────────────────────────────── */}
      <div style={GLASS}>
        <div style={{ padding: "20px" }}>
          <p className="data-label" style={{ marginBottom: 16 }}>
            Progress
          </p>
          <OrderTimeline currentStatus={order.status} />
        </div>
      </div>

      {/* ── Status action button ─────────────────────────────────── */}
      <StatusUpdater order={order} onUpdateStatus={handleStatusUpdate} />

      {/* ── QR scanner button ─────────────────────────────────────── */}
      {order.status === "scheduled" && (
        <button
          onClick={() => setScannerOpen(true)}
          className="driver-btn-ghost"
        >
          <CameraIcon size={18} />
          Scan Customer QR Code
        </button>
      )}

      {/* ── Order details ─────────────────────────────────────────── */}
      <div style={GLASS}>
        <div style={{ padding: "20px" }}>
          <p className="data-label" style={{ marginBottom: 4 }}>
            Order Details
          </p>
          {/* last row has no bottom border — remove it via :last-child via wrapper trick */}
          <div>
            <DetailRow
              Icon={CalendarIcon}
              label="Scheduled"
              value={formatPickupTime(order.pickup_time)}
            />
            {order.weight_lbs != null && (
              <DetailRow
                Icon={WeightIcon}
                label="Weight"
                value={`${order.weight_lbs} lbs`}
              />
            )}
            {order.special_instructions && (
              <DetailRow
                Icon={FileTextIcon}
                label="Instructions"
                value={order.special_instructions}
              />
            )}
            {order.total_cents != null && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  paddingTop: 13,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <DollarSignIcon size={14} style={{ color: "#555" }} />
                  <span className="data-label" style={{ textTransform: "none", letterSpacing: 0 }}>
                    Total
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: "#34D399",
                    letterSpacing: "-0.4px",
                  }}
                >
                  {formatPrice(order.total_cents)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
