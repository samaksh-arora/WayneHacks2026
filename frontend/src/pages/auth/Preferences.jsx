import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import ThemeToggle from "../../components/shared/ThemeToggle";

const DETERGENT_OPTIONS = [
  { value: "regular", label: "Regular", emoji: "🧴" },
  { value: "unscented", label: "Unscented", emoji: "🌿" },
  { value: "sensitive", label: "Sensitive Skin", emoji: "🌸" },
];

const FOLD_OPTIONS = [
  { value: "standard", label: "Standard Fold", emoji: "👕" },
  { value: "hanging", label: "Hanging", emoji: "🪝" },
  { value: "konmari", label: "Marie Kondo", emoji: "✨" },
];

export default function Preferences() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [detergent, setDetergent] = useState("regular");
  const [foldStyle, setFoldStyle] = useState("standard");
  const [notifications, setNotifications] = useState(true);

  function proceed() {
    // Preferences are stored locally for now
    localStorage.setItem("sudsly-prefs", JSON.stringify({ detergent, foldStyle, notifications }));
    navigate(`/${role ?? "customer"}`, { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Your Preferences</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Customize your laundry experience.</p>
        </div>

        <div className="space-y-6">
          {/* Detergent */}
          <div className="card-bordered p-5">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Detergent</h3>
            <div className="space-y-2">
              {DETERGENT_OPTIONS.map(({ value, label, emoji }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDetergent(value)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                    ${detergent === value
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                      : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                >
                  <span className="text-lg">{emoji}</span>
                  {label}
                  {detergent === value && <span className="ml-auto text-blue-500">✓</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Fold style */}
          <div className="card-bordered p-5">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Fold Style</h3>
            <div className="space-y-2">
              {FOLD_OPTIONS.map(({ value, label, emoji }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFoldStyle(value)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                    ${foldStyle === value
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                      : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                >
                  <span className="text-lg">{emoji}</span>
                  {label}
                  {foldStyle === value && <span className="ml-auto text-blue-500">✓</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Push notifications */}
          <div className="card-bordered p-5 flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Push Notifications</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Get updates on your order
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNotifications((n) => !n)}
              className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0
                ${notifications ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"}`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform
                  ${notifications ? "translate-x-6" : "translate-x-0.5"}`}
              />
            </button>
          </div>

          <button onClick={proceed} className="btn-primary w-full">
            Save preferences
          </button>

          <button
            onClick={proceed}
            className="w-full text-sm text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400 transition-colors py-2"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
