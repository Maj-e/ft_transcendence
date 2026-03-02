// frontend/src/pages/Profile/components/ProfileInfo.tsx
//
// "Info" tab — 42 Intra data with approved projects sorted by date.
// Uses CSS variable --accent (set by Profile.tsx) for coalition-colored accents.
// Respects privacy settings: owner & friends see everything,
// non-friends only see sections the user has made public.

import { useState } from "react";
import type { ProfileData } from "../types";

interface Props {
  profile: ProfileData;
  isOwn: boolean;
  isFriend: boolean;
}

export default function ProfileInfo({ profile, isOwn, isFriend }: Props) {
  const pd = profile.profileData;
  const privacy = profile.privacySettings;
  const canSeeAll = isOwn || isFriend;
  const [showAllProjects, setShowAllProjects] = useState(false);

  const projects = pd.approvedProjects ?? [];
  const pointsBreakdown = profile.customizationPointsBreakdown ?? {};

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

  const showLevel = canSeeAll || privacy?.showLevel;
  const showProjects = canSeeAll || privacy?.showProjects;

  // If nothing is visible, show a minimal message
  if (!showLevel && !showProjects) {
    return (
      <div className="rounded-xl border border-gray-700/50 bg-gray-800/80 p-6 text-center backdrop-blur">
        <svg className="mx-auto mb-2 h-8 w-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <p className="text-sm text-gray-500">
          This information is private
        </p>
        <p className="mt-1 text-xs text-gray-600">
          Only friends can see the full profile
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cursus progress — gated by showLevel */}
      {showLevel && (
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
      )}

      {/* Approved projects — gated by showProjects */}
      {showProjects && projects.length > 0 && (
        <Card title={`Approved Projects (${projects.length})`}>
          <div className="divide-y divide-gray-700/50">
            {visibleProjects.map((p) => {
              const projectPoints = pointsBreakdown[p.name] ?? 0;
              return (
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
                  <div className="flex items-center gap-2">
                    {projectPoints > 0 && (
                      <span className="rounded bg-amber-900/40 px-2 py-0.5 text-xs font-semibold text-amber-300">
                        +{projectPoints} CP
                      </span>
                    )}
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
                </div>
              );
            })}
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
