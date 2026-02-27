// frontend/src/pages/Profile/Profile.tsx
//
// Profile page — sidebar + tabbed main area layout.
// Sets CSS custom properties --accent / --accent-light from coalition color.
// Includes FirefliesBackground (fixed, stays in place on scroll).

import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import FirefliesBackground from "../../components/FirefliesBackground";
import { useProfile } from "./hooks/useProfile";
import ProfileSidebar from "./components/ProfileSidebar";
import ProfileInfo from "./components/ProfileInfo";
import ProfileCharacters from "./components/ProfileCharacters";
import FriendsList from "./components/FriendsList";
import FriendRequests from "./components/FriendRequests";
import FriendSearch from "./components/FriendSearch";

type Tab = "info" | "characters";

/** Lighten a hex color by mixing with white */
function lightenHex(hex: string, amount = 0.35): string {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  const lr = Math.round(r + (255 - r) * amount);
  const lg = Math.round(g + (255 - g) * amount);
  const lb = Math.round(b + (255 - b) * amount);
  return `#${lr.toString(16).padStart(2, "0")}${lg.toString(16).padStart(2, "0")}${lb.toString(16).padStart(2, "0")}`;
}

const DEFAULT_ACCENT = "#a855f7"; // purple-500 fallback

export default function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("info");

  const {
    currentUserId,
    profile,
    characters,
    friends,
    pendingReceived,
    pendingSent,
    allUsers,
    loading,
    error,
    success,
    isOwn,
    targetUserId,
    friendIds,
    pendingSentIds,
    pendingReceivedIds,
    updateStatus,
    uploadAvatar,
    removeAvatar,
    sendFriendRequest,
    acceptRequest,
    rejectRequest,
    removeFriend,
  } = useProfile(userId);

  // Derive accent colors from coalition
  const accent = profile?.profileData?.coalitionColor || DEFAULT_ACCENT;
  const accentLight = useMemo(() => lightenHex(accent), [accent]);
  const cssVars = {
    "--accent": accent,
    "--accent-light": accentLight,
  } as React.CSSProperties;

  // ── Loading ─────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <>
        <Navbar />
        <FirefliesBackground />
        <div className="relative z-10 flex min-h-screen items-center justify-center">
          <div className="flex items-center gap-2 text-gray-400">
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-sm">Loading profile…</span>
          </div>
        </div>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <Navbar />
        <FirefliesBackground />
        <div className="relative z-10 mx-auto mt-24 max-w-md px-4 text-center">
          {error && (
            <div className="mb-4 rounded-lg border border-red-800 bg-red-900/30 px-4 py-2 text-sm text-red-300">
              {error}
            </div>
          )}
          <p className="mb-4 text-gray-400">
            No profile data available. Are you logged in?
          </p>
          <button
            onClick={() => navigate("/home")}
            className="rounded-lg bg-gray-700 px-4 py-2 text-sm text-white transition hover:bg-gray-600"
          >
            ← Back to Home
          </button>
        </div>
      </>
    );
  }

  // ── Main layout ─────────────────────────────────────────────────────────

  return (
    <>
      <Navbar />
      <FirefliesBackground />
      <div className="relative z-10 mx-auto mt-20 max-w-6xl px-4 pb-12" style={cssVars}>
        {/* Toast messages */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-900/30 px-4 py-2 text-sm text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-green-800 bg-green-900/30 px-4 py-2 text-sm text-green-300">
            {success}
          </div>
        )}

        {/* Back button for other profiles */}
        {userId && userId !== currentUserId && (
          <button
            onClick={() => navigate("/profile")}
            className="mb-4 rounded-lg bg-gray-700 px-3 py-1.5 text-xs text-white transition hover:bg-gray-600"
          >
            ← My Profile
          </button>
        )}

        {/* Sidebar + Main */}
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* ── Sidebar ── */}
          <aside className="w-full flex-shrink-0 lg:w-72">
            <ProfileSidebar
              profile={profile}
              isOwn={isOwn}
              friendCount={friends.length}
              onUpdateStatus={updateStatus}
              onUploadAvatar={uploadAvatar}
              onRemoveAvatar={removeAvatar}
            />
          </aside>

          {/* ── Main area ── */}
          <main className="flex-1 space-y-4">
            {/* Tab bar */}
            <div className="flex gap-1 rounded-xl border border-gray-700/50 bg-gray-800/60 p-1 backdrop-blur">
              <TabButton
                active={tab === "info"}
                onClick={() => setTab("info")}
                label="Info"
                accent={accent}
              />
              <TabButton
                active={tab === "characters"}
                onClick={() => setTab("characters")}
                label={`Characters (${characters.length})`}
                accent={accent}
              />
            </div>

            {/* Tab content */}
            {tab === "info" && (
              <div className="space-y-4">
                <ProfileInfo profile={profile} />

                <FriendsList
                  friends={friends}
                  isOwn={isOwn}
                  onRemoveFriend={removeFriend}
                />

                {isOwn && (
                  <>
                    <FriendRequests
                      pendingReceived={pendingReceived}
                      pendingSent={pendingSent}
                      allUsers={allUsers}
                      onAccept={acceptRequest}
                      onReject={rejectRequest}
                    />

                    {currentUserId && (
                      <FriendSearch
                        allUsers={allUsers}
                        currentUserId={currentUserId}
                        friendIds={friendIds}
                        pendingSentIds={pendingSentIds}
                        pendingReceivedIds={pendingReceivedIds}
                        onSendRequest={sendFriendRequest}
                      />
                    )}
                  </>
                )}

                {/* Other profile: friend action */}
                {!isOwn && currentUserId && targetUserId && (
                  <div className="rounded-xl border border-gray-700/50 bg-gray-800/80 p-4 backdrop-blur">
                    {friendIds.has(currentUserId) ? (
                      <span className="text-sm text-green-400">
                        ✓ You are friends
                      </span>
                    ) : pendingSentIds.has(targetUserId) ? (
                      <span className="text-sm text-yellow-400">
                        ⏳ Friend request sent
                      </span>
                    ) : pendingReceivedIds.has(targetUserId) ? (
                      <span className="text-sm text-yellow-400">
                        ⏳ Pending request from this user
                      </span>
                    ) : (
                      <button
                        onClick={() => sendFriendRequest(targetUserId)}
                        className="rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:opacity-80"
                        style={{ backgroundColor: accent }}
                      >
                        Send Friend Request
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {tab === "characters" && (
              <ProfileCharacters characters={characters} />
            )}
          </main>
        </div>
      </div>
    </>
  );
}

// ── Tab button ──────────────────────────────────────────────────────────────

function TabButton({
  active,
  onClick,
  label,
  accent,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  accent: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
        active
          ? "text-white shadow"
          : "text-gray-400 hover:bg-gray-700/50 hover:text-gray-300"
      }`}
      style={
        active
          ? { backgroundColor: `${accent}33`, color: "#fff", borderBottom: `2px solid ${accent}` }
          : undefined
      }
    >
      {label}
    </button>
  );
}
