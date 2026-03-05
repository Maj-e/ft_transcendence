// frontend/src/pages/Profile/components/ProfileSidebar.tsx
//
// Left sidebar (lg+) / top card (mobile).
// Avatar (clickable to upload on own profile), name, online badge,
// status (inline editable on own profile), coalition, level, quick stats.
// Uses CSS variable --accent (set by Profile.tsx) for coalition-colored accents.
// Respects privacy settings for non-friend visitors.

import { useState, useRef } from "react";
import type { ProfileData } from "../types";

interface Props {
  profile: ProfileData;
  isOwn: boolean;
  isFriend: boolean;
  friendCount: number;
  onUpdateStatus: (msg: string | null) => Promise<void>;
  onUploadAvatar: (base64: string) => Promise<void>;
  onRemoveAvatar: () => Promise<void>;
}

export default function ProfileSidebar({
  profile,
  isOwn,
  isFriend,
  friendCount,
  onUpdateStatus,
  onUploadAvatar,
  onRemoveAvatar,
}: Props) {
  const [editingStatus, setEditingStatus] = useState(false);
  const [statusDraft, setStatusDraft] = useState(profile.statusMessage ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  const privacy = profile.privacySettings;
  const canSeeAll = isOwn || isFriend;

  const handleAvatarClick = () => {
    if (isOwn) fileRef.current?.click();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500_000) {
      alert("Avatar too large (max 500 KB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onUploadAvatar(reader.result as string);
    reader.readAsDataURL(file);
  };

  const saveStatus = async () => {
    await onUpdateStatus(statusDraft || null);
    setEditingStatus(false);
  };

  const pd = profile.profileData;

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-gray-700/50 bg-gray-800/90 p-6 backdrop-blur lg:sticky lg:top-24">
      {/* Avatar */}
      <div className="group relative">
        {profile.avatar ? (
          <img
            src={profile.avatar}
            alt={profile.login}
            onClick={handleAvatarClick}
            className={`h-28 w-28 rounded-full border-3 object-cover shadow-lg ${
              isOwn
                ? "cursor-pointer transition"
                : ""
            }`}
            style={{
              borderColor: isOwn
                ? "var(--accent)"
                : "rgba(75,85,99,0.6)",
            }}
          />
        ) : (
          <div
            onClick={handleAvatarClick}
            className={`flex h-28 w-28 items-center justify-center rounded-full border-3 bg-gray-700 text-4xl text-gray-400 shadow-lg ${
              isOwn ? "cursor-pointer" : ""
            }`}
            style={{
              borderColor: isOwn
                ? "var(--accent)"
                : "rgba(75,85,99,0.6)",
            }}
          >
            ?
          </div>
        )}

        {/* Upload overlay */}
        {isOwn && (
          <div
            onClick={handleAvatarClick}
            className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/50 opacity-0 transition group-hover:opacity-100"
          >
            <svg
              className="h-6 w-6 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          onChange={handleFile}
          className="hidden"
        />

        {/* Online dot */}
        <span
          className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-gray-800 ${
            profile.online
              ? "bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)]"
              : "bg-gray-500"
          }`}
        />
      </div>

      {/* Revert avatar */}
      {isOwn && profile.customAvatar && (
        <button
          onClick={onRemoveAvatar}
          className="text-xs text-gray-500 underline transition hover:text-gray-300"
        >
          Reset to intra avatar
        </button>
      )}

      {/* Name */}
      <div className="text-center">
        <h1 className="text-xl font-bold text-white">{profile.login}</h1>
        {profile.displayName !== profile.login && (
          <p className="text-sm text-gray-400">{profile.displayName}</p>
        )}
      </div>

      {/* Status — visible to owner (editable), friends, or if privacy allows */}
      {(canSeeAll || privacy?.showStatus) ? (
        editingStatus ? (
          <div className="flex w-full gap-1">
            <input
              type="text"
              value={statusDraft}
              onChange={(e) => setStatusDraft(e.target.value)}
              maxLength={280}
              onKeyDown={(e) => e.key === "Enter" && saveStatus()}
              autoFocus
              className="flex-1 rounded-lg border border-gray-600 bg-gray-900 px-2 py-1 text-xs text-white outline-none"
              style={{ borderColor: "var(--accent)" }}
            />
            <button
              onClick={saveStatus}
              className="rounded-lg px-2 py-1 text-xs text-white"
              style={{ backgroundColor: "var(--accent)" }}
            >
              ✓
            </button>
            <button
              onClick={() => setEditingStatus(false)}
              className="rounded-lg bg-gray-700 px-2 py-1 text-xs text-gray-300 hover:bg-gray-600"
            >
              ✕
            </button>
          </div>
        ) : (
          <p
            onClick={() => isOwn && setEditingStatus(true)}
            className={`max-w-full text-center text-sm italic text-gray-400 ${
              isOwn ? "cursor-pointer rounded px-2 py-0.5 transition hover:bg-gray-700/50 hover:text-gray-300" : ""
            }`}
            title={isOwn ? "Click to edit" : undefined}
          >
            {profile.statusMessage || (isOwn ? "Click to set status…" : "No status")}
          </p>
        )
      ) : null}

      {/* Divider */}
      <div className="w-full border-t border-gray-700" />

      {/* Quick stats — some gated by privacy */}
      <div className="grid w-full grid-cols-2 gap-3 text-center">
        {(canSeeAll || privacy?.showLevel) && (
          <QuickStat label="Level" value={pd.cursusLevel?.toFixed(2) ?? "—"} />
        )}
        {(canSeeAll || privacy?.showFriends) && (
          <QuickStat label="Friends" value={String(friendCount)} />
        )}
        {(canSeeAll || privacy?.showStats) && (
          <>
            <QuickStat label="Wallet" value={String(pd.wallet ?? 0)} />
            <QuickStat
              label="Eval. Points"
              value={String(pd.correctionPoints ?? 0)}
            />
          </>
        )}
      </div>

      {/* Coalition */}
      {pd.coalition && (
        <>
          <div className="w-full border-t border-gray-700" />
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
            />
            <span
              className="text-sm font-medium"
              style={{ color: "var(--accent-light)" }}
            >
              {pd.coalition}
            </span>
          </div>
        </>
      )}

      {/* Member since */}
      <p className="text-xs text-gray-600">
        Member since {new Date(profile.createdAt).toLocaleDateString()}
      </p>
    </div>
  );
}

function QuickStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-700/50 bg-gray-700/50 px-2 py-2">
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-gray-500">
        {label}
      </div>
    </div>
  );
}
