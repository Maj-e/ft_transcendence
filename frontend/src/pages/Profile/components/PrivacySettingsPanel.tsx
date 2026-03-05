// frontend/src/pages/Profile/components/PrivacySettingsPanel.tsx
//
// "Privacy" tab — lets the user toggle which profile sections
// are visible to non-friend visitors. Friends always see everything.
// Characters are always friends-only (not configurable).

import type { PrivacySettings } from "../types";

interface Props {
  settings: PrivacySettings;
  onUpdate: (patch: Partial<PrivacySettings>) => Promise<void>;
}

const TOGGLES: Array<{
  key: keyof PrivacySettings;
  label: string;
  description: string;
  icon: string;
}> = [
  {
    key: "showStatus",
    label: "Status Message",
    description: "Your status message on the sidebar",
    icon: "💬",
  },
  {
    key: "showLevel",
    label: "Cursus Level & Progress",
    description: "Level bar, pool info, and customization points",
    icon: "📊",
  },
  {
    key: "showProjects",
    label: "Approved Projects",
    description: "Your 42 projects list and grades",
    icon: "📁",
  },
  {
    key: "showStats",
    label: "Wallet & Eval Points",
    description: "Wallet balance and correction points in the sidebar",
    icon: "💰",
  },
  {
    key: "showFriends",
    label: "Friends List",
    description: "Who you are friends with",
    icon: "👥",
  },
];

export default function PrivacySettingsPanel({ settings, onUpdate }: Props) {
  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="rounded-xl border border-gray-700/50 bg-gray-800/80 p-5 backdrop-blur">
        <div className="mb-1 flex items-center gap-2">
          <svg
            className="h-5 w-5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <h2 className="text-sm font-bold text-white">Privacy Settings</h2>
        </div>
        <p className="text-xs text-gray-500">
          Control what non-friend visitors can see on your profile.
          Friends always have full access to your profile information.
        </p>
      </div>

      {/* Toggle list */}
      <div className="overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/80 backdrop-blur">
        <div className="divide-y divide-gray-700/50">
          {TOGGLES.map((t) => (
            <div
              key={t.key}
              className="flex items-center justify-between px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{t.icon}</span>
                <div>
                  <p className="text-sm font-medium text-gray-200">
                    {t.label}
                  </p>
                  <p className="text-xs text-gray-500">{t.description}</p>
                </div>
              </div>

              <Toggle
                checked={settings[t.key]}
                onChange={(val) => onUpdate({ [t.key]: val })}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Characters note */}
      <div className="rounded-xl border border-amber-800/30 bg-amber-900/10 px-5 py-3.5">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 text-sm">⚔️</span>
          <div>
            <p className="text-xs font-medium text-amber-300/90">
              Characters are always friends-only
            </p>
            <p className="mt-0.5 text-xs text-amber-400/60">
              Only your friends can see your characters when visiting your
              profile. You can manage your own characters from the Heroes page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Toggle switch ───────────────────────────────────────────────────────────

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
        checked ? "bg-[var(--accent)]" : "bg-gray-600"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}
