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
    return () => { stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
      {/* Camera viewport */}
      <div className="w-full max-w-lg aspect-[4/3] relative overflow-hidden bg-black">
        {cameraError ? (
          <div className="absolute inset-0 flex items-center justify-center px-8">
            <p className="text-gray-500 text-center text-sm leading-relaxed">{cameraError}</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        )}

        {/* Scan-frame overlay */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Darken edges */}
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse 60% 55% at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)" }}
          />
          {/* Corner brackets */}
          {[
            "top-7 left-7 border-t-2 border-l-2",
            "top-7 right-7 border-t-2 border-r-2",
            "bottom-7 left-7 border-b-2 border-l-2",
            "bottom-7 right-7 border-b-2 border-r-2",
          ].map((cls, i) => (
            <div key={i} className={`absolute w-6 h-6 border-blue-500 ${cls}`} />
          ))}
        </div>

        {/* Hint */}
        <p className="absolute bottom-3 inset-x-0 text-center text-white/30 text-xs uppercase tracking-widest pointer-events-none">
          {cameraReady ? "Point at bag QR code" : "Starting camera…"}
        </p>
      </div>

      {/* Controls */}
      <div className="w-full max-w-lg px-6 py-8 flex flex-col gap-3">
        <button
          onClick={() => onMatch?.("SUDSLY-DEMO-BAG-01")}
          className="btn-primary w-full"
        >
          Simulate Scan (Demo)
        </button>
        <button
          onClick={onCancel}
          className="w-full py-4 rounded-2xl border border-gray-700 text-gray-400 font-semibold text-sm transition-colors hover:border-gray-500"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
