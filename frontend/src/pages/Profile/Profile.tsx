// frontend/src/pages/Profile/Profile.tsx
//
// Profile page — sidebar + tabbed main area layout.
// Own profile: no Characters tab (use Heroes in navbar), shows privacy settings.
// Friend profile: shows Characters tab + full data.
// Non-friend profile: respects target user's privacy settings.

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
import PrivacySettingsPanel from "./components/PrivacySettingsPanel";

type Tab = "info" | "characters" | "privacy";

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
    isFriend,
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
    updatePrivacySettings,
  } = useProfile(userId);

  // Derive accent colors from coalition
  const accent = profile?.profileData?.coalitionColor || DEFAULT_ACCENT;
  const accentLight = useMemo(() => lightenHex(accent), [accent]);
  const cssVars = {
    "--accent": accent,
    "--accent-light": accentLight,
  } as React.CSSProperties;

  // Determine what content is visible based on privacy
  const privacy = profile?.privacySettings;
  const canSeeAll = isOwn || isFriend; // Owner & friends see everything
  // Characters: only friends can see them (never on own profile page)
  const showCharactersTab = !isOwn && isFriend && characters.length > 0;

  // ── Loading ─────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)] text-white">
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
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)] text-white">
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
      </div>
    );
  }

  // ── Main layout ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)] text-white">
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
              isFriend={isFriend}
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
              {showCharactersTab && (
                <TabButton
                  active={tab === "characters"}
                  onClick={() => setTab("characters")}
                  label={`Characters (${characters.length})`}
                  accent={accent}
                />
              )}
              {isOwn && (
                <TabButton
                  active={tab === "privacy"}
                  onClick={() => setTab("privacy")}
                  label="Privacy"
                  accent={accent}
                  icon={
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  }
                />
              )}
            </div>

            {/* Tab content */}
            {tab === "info" && (
              <div className="space-y-4">
                <ProfileInfo
                  profile={profile}
                  isOwn={isOwn}
                  isFriend={isFriend}
                />

                {/* Friends list — visible to owner, friends, or if privacy allows */}
                {(canSeeAll || privacy?.showFriends) && (
                  <FriendsList
                    friends={friends}
                    isOwn={isOwn}
                    onRemoveFriend={removeFriend}
                  />
                )}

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
                    {isFriend ? (
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-green-400">
                          ✓ You are friends
                        </span>
                        <button
                          onClick={() => {
                            window.dispatchEvent(
                              new CustomEvent("chat:open", {
                                detail: { userId: targetUserId },
                              }),
                            );
                          }}
                          className="rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:opacity-80"
                          style={{ backgroundColor: accent }}
                        >
                          💬 Message
                        </button>
                      </div>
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

            {tab === "characters" && showCharactersTab && (
              <ProfileCharacters characters={characters} />
            )}

            {tab === "privacy" && isOwn && privacy && (
              <PrivacySettingsPanel
                settings={privacy}
                onUpdate={updatePrivacySettings}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

// ── Tab button ──────────────────────────────────────────────────────────────

function TabButton({
  active,
  onClick,
  label,
  accent,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  accent: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition ${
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
      {icon}
      {label}
    </button>
  );
}
