// frontend/src/pages/Profile/components/ProfileInfo.tsx
//
// "Info" tab — 42 Intra data with approved projects sorted by date.
// Uses CSS variable --accent (set by Profile.tsx) for coalition-colored accents.

import { useState } from "react";
import type { ProfileData } from "../types";

interface Props {
  profile: ProfileData;
}

export default function ProfileInfo({ profile }: Props) {
  const pd = profile.profileData;
  const [showAllProjects, setShowAllProjects] = useState(false);

  const projects = pd.approvedProjects ?? [];

  // Sort by markedAt descending (most recent first), fallback to array order
  const sortedProjects = [...projects].sort((a, b) => {
    if (a.markedAt && b.markedAt)
      return new Date(b.markedAt).getTime() - new Date(a.markedAt).getTime();
    if (a.markedAt) return -1;
    if (b.markedAt) return 1;
    return 0;
  });

  const visibleProjects = showAllProjects
    ? sortedProjects
    : sortedProjects.slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Cursus progress */}
      <Card title="Cursus Progress">
        <div className="space-y-3 p-4">
          {/* Level bar — uses coalition accent */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-sm text-gray-400">Level</span>
              <span
                className="text-sm font-bold"
                style={{ color: "var(--accent)" }}
              >
                {pd.cursusLevel?.toFixed(2) ?? "—"}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-700">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${((pd.cursusLevel ?? 0) % 1) * 100}%`,
                  background: `linear-gradient(to right, var(--accent), var(--accent-light))`,
                }}
              />
            </div>
          </div>

          {/* Pool info */}
          {pd.poolMonth && pd.poolYear && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Pool</span>
              <span className="text-sm capitalize text-white">
                {pd.poolMonth} {pd.poolYear}
              </span>
            </div>
          )}

          {/* Points */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Customization Points</span>
            <span
              className="text-sm font-medium"
              style={{ color: "var(--accent-light)" }}
            >
              {profile.customizationPoints}
            </span>
          </div>
        </div>
      </Card>

      {/* Approved projects */}
      {projects.length > 0 && (
        <Card title={`Approved Projects (${projects.length})`}>
          <div className="divide-y divide-gray-700/50">
            {visibleProjects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-4 py-2.5"
              >
                <div className="flex flex-col">
                  <span className="text-sm text-gray-300">{p.name}</span>
                  {p.markedAt && (
                    <span className="text-[10px] text-gray-600">
                      {new Date(p.markedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-bold ${
                    p.finalMark != null && p.finalMark >= 100
                      ? "bg-green-900/40 text-green-400"
                      : p.finalMark != null && p.finalMark >= 75
                        ? "bg-blue-900/40 text-blue-400"
                        : "bg-gray-700 text-gray-400"
                  }`}
                >
                  {p.finalMark ?? "—"}
                </span>
              </div>
            ))}
          </div>

          {projects.length > 5 && (
            <button
              onClick={() => setShowAllProjects(!showAllProjects)}
              className="w-full border-t border-gray-700 px-4 py-2.5 text-xs transition hover:bg-gray-700/30"
              style={{ color: "var(--accent)" }}
            >
              {showAllProjects
                ? "Show less"
                : `Show all ${projects.length} projects`}
            </button>
          )}
        </Card>
      )}
    </div>
  );
}

// ── Card wrapper ────────────────────────────────────────────────────────────

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/80 backdrop-blur">
      <div className="border-b border-gray-700 bg-gray-700/40 px-4 py-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}
