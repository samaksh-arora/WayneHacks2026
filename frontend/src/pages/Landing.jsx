import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div
      style={{ fontFamily: "'Inter', sans-serif" }}
      className="relative min-h-screen w-full bg-white overflow-hidden flex flex-col items-center justify-between"
    >

      {/* ── Top spacer ───────────────────────────────────────── */}
      <div className="relative z-10 mt-14" />

      {/* ── Brand name + label ───────────────────────────────── */}
      <div className="relative z-10 flex flex-col items-center gap-2 -mt-8">
        <h1
          style={{
            fontSize: "clamp(3.5rem, 14vw, 6rem)",
            fontWeight: 900,
            letterSpacing: "-0.04em",
            color: "#3B82F6",
            lineHeight: 1,
          }}
        >
          Sudsly
        </h1>
        <p className="text-xs text-gray-400 tracking-wide">
          Fresh laundry, zero effort
        </p>
      </div>

      {/* ── Bottom CTA ───────────────────────────────────────── */}
      <div className="relative z-10 w-full px-6 pb-10 flex flex-col items-center gap-3 max-w-sm mx-auto">
        <Link
          to="/register"
          className="w-full text-center text-white font-semibold text-base py-4 rounded-2xl transition-colors"
          style={{ background: "#3B82F6" }}
        >
          Get Started
        </Link>

        <p className="text-xs text-gray-400 mt-1">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-500 font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}