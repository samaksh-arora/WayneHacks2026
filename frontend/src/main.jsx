import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root"));

// lib/supabase.js calls createClient() at import time, which throws if these
// are missing — leaving a blank page. Check first and show what's wrong.
const REQUIRED_ENV = ["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY"];
const missing = REQUIRED_ENV.filter((k) => !import.meta.env[k]);

if (missing.length > 0) {
  root.render(
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 560, margin: "64px auto", padding: "0 16px", lineHeight: 1.5 }}>
      <h1 style={{ fontSize: 22 }}>Sudsly isn't configured yet</h1>
      <p>Missing environment variables:</p>
      <ul>{missing.map((k) => <li key={k}><code>{k}</code></li>)}</ul>
      <p>
        Create <code>frontend/.env</code> (copy <code>.env.example</code> from the repo root),
        fill in your Supabase project URL and anon key, then restart <code>npm run dev</code>.
      </p>
    </div>,
  );
} else {
  import("./App").then(({ default: App }) => {
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  });
}
