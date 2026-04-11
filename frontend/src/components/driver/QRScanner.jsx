import { useEffect, useRef, useState } from "react";

export default function QRScanner({ onMatch, onCancel }) {
  const videoRef = useRef(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  useEffect(() => {
    let stream = null;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
        }
      } catch {
        setCameraError("Camera access denied. Use the demo button below.");
      }
    }

    startCamera();

    return () => {
      stream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  function handleSimulate() {
    onMatch?.("SUDSLY-DEMO-BAG-01");
  }

  return (
    <div style={{
      background: "#000",
      minHeight: "100dvh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}>
      {/* Camera viewport — takes up the bulk of the screen */}
      <div style={{
        width: "100%",
        maxWidth: 520,
        aspectRatio: "4/3",
        background: "#0a0a0a",
        position: "relative",
        overflow: "hidden",
        borderTop: "1px solid #1a1a1a",
        borderBottom: "1px solid #1a1a1a",
      }}>
        {cameraError ? (
          <div style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 32,
          }}>
            <p style={{
              color: "#555",
              textAlign: "center",
              fontSize: 15,
              lineHeight: 1.6,
            }}>
              {cameraError}
            </p>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}

        {/* Scan-frame overlay — four corner brackets */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {/* Darken edges */}
          <div style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 60% 55% at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)",
          }} />

          {/* Corner marks */}
          {[
            { top: 28, left: 28, bt: "3px solid #2563eb", bb: "none", bl: "3px solid #2563eb", br: "none" },
            { top: 28, right: 28, bt: "3px solid #2563eb", bb: "none", bl: "none",            br: "3px solid #2563eb" },
            { bottom: 28, left: 28, bt: "none", bb: "3px solid #2563eb", bl: "3px solid #2563eb", br: "none" },
            { bottom: 28, right: 28, bt: "none", bb: "3px solid #2563eb", bl: "none",           br: "3px solid #2563eb" },
          ].map((c, i) => (
            <div key={i} style={{
              position: "absolute",
              width: 26,
              height: 26,
              top: c.top,
              bottom: c.bottom,
              left: c.left,
              right: c.right,
              borderTop: c.bt,
              borderBottom: c.bb,
              borderLeft: c.bl,
              borderRight: c.br,
            }} />
          ))}
        </div>

        {/* Status hint at bottom of frame */}
        <p style={{
          position: "absolute",
          bottom: 14,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(255,255,255,0.3)",
          fontSize: 11,
          letterSpacing: 2,
          textTransform: "uppercase",
          pointerEvents: "none",
        }}>
          {cameraReady ? "Point at bag QR code" : "Starting camera…"}
        </p>
      </div>

      {/* Controls below the camera */}
      <div style={{
        width: "100%",
        maxWidth: 520,
        padding: "28px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}>
        <button
          onClick={handleSimulate}
          style={{
            background: "#1d4ed8",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "18px 0",
            fontSize: 17,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: 0.5,
          }}
        >
          Simulate Match (Demo)
        </button>

        <button
          onClick={onCancel}
          style={{
            background: "transparent",
            color: "#555",
            border: "1px solid #222",
            borderRadius: 10,
            padding: "16px 0",
            fontSize: 16,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
