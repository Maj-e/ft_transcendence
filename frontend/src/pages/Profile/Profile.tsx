// frontend/src/pages/Profile/Profile.tsx
//
// Profile page — Minimal display of user management features.
// Shows: avatar, status message, intra level, characters, friends.
// Editable for own profile; read-only for others.

import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { buildUrl } from "../../lib/api";
import { getCurrentUser, getToken } from "../../lib/auth";
import Navbar from "../../components/Navbar/Navbar";
import "./Profile.css";

// ── Types ───────────────────────────────────────────────────────────────────

interface ProfileData {
  id: string;
  login: string;
  displayName: string;
  avatar: string | null;
  imageUrl: string | null;
  customAvatar: string | null;
  statusMessage: string | null;
  online: boolean;
  lastSeenAt: string | null;
  profileData: {
    firstName: string;
    lastName: string;
    displayName: string;
    poolYear: string | null;
    poolMonth: string | null;
    wallet: number;
    correctionPoints: number;
    cursusLevel: number;
    isStaff: boolean;
    coalition: string | null;
    approvedProjects: Array<{ id: number; name: string; slug: string; finalMark: number | null }>;
    projectScores: Record<string, number>;
  };
  customizationPoints: number;
  createdAt: string;
}

interface CharacterData {
  id: string;
  userId: string;
  name: string;
  className: string;
  str: number;
  dex: number;
  int: number;
  con: number;
  melee: number;
  ranged: number;
  magic: number;
  maxHP: number;
  currentHP: number;
  magicPoints: number;
  talents: string[];
  inventory: string[];
  spells: string[];
  createdAt: string;
  updatedAt: string;
}

interface FriendshipData {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface FriendDisplay {
  friendship: FriendshipData;
  friendUserId: string;
  friendLogin: string;
  online: boolean;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function fmt(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toISOString().replace("T", " ").slice(0, 19);
}

type Row = [string, string | number | null | undefined];

function Block({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="p-block">
      <div className="p-block-title">{title}</div>
      <table className="p-table">
        <tbody>
          {rows.map(([k, v], i) => (
            <tr key={i}>
              <td className="p-key">{k}</td>
              <td className="p-val">{v ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Headers helper ──────────────────────────────────────────────────────────

function authHeaders(): HeadersInit {
  const token = getToken();
  return token
    ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" };
}

// ── Component ───────────────────────────────────────────────────────────────

export default function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [friends, setFriends] = useState<FriendDisplay[]>([]);
  const [pendingReceived, setPendingReceived] = useState<FriendshipData[]>([]);
  const [pendingSent, setPendingSent] = useState<FriendshipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Edit state
  const [statusDraft, setStatusDraft] = useState("");
  const [searchLogin, setSearchLogin] = useState("");
  const [allUsers, setAllUsers] = useState<Array<{ id: string; login: string }>>([]);

  const isOwn = !userId || userId === currentUserId;
  const targetUserId = userId ?? currentUserId;

  // ── Fetch profile ──────────────────────────────────────────────────────

  const fetchProfile = useCallback(async (uid: string) => {
    const headers: HeadersInit = getToken()
      ? { Authorization: `Bearer ${getToken()}` }
      : {};

    try {
      // Fetch public profile
      const profileRes = await fetch(buildUrl(`/api/users/${uid}/public-profile`), { headers });
      if (!profileRes.ok) throw new Error("Failed to fetch profile");
      const profileData: ProfileData = await profileRes.json();
      setProfile(profileData);
      setStatusDraft(profileData.statusMessage ?? "");

      // Fetch characters
      const charsRes = await fetch(buildUrl(`/api/player/characters/by-user/${uid}`), { headers });
      const charData = charsRes.ok ? await charsRes.json() : [];
      setCharacters(Array.isArray(charData) ? charData : charData ? [charData] : []);

      // Fetch friends
      const friendsRes = await fetch(buildUrl(`/api/friends/user/${uid}`), { headers });
      const friendships: FriendshipData[] = friendsRes.ok ? await friendsRes.json() : [];

      // Resolve friend logins and online status
      const friendDisplays: FriendDisplay[] = [];
      for (const f of friendships) {
        const friendId = f.requesterId === uid ? f.addresseeId : f.requesterId;
        try {
          const friendProfileRes = await fetch(
            buildUrl(`/api/users/${friendId}/public-profile`),
            { headers },
          );
          if (friendProfileRes.ok) {
            const fp = await friendProfileRes.json();
            friendDisplays.push({
              friendship: f,
              friendUserId: friendId,
              friendLogin: fp.login,
              online: fp.online,
            });
          } else {
            friendDisplays.push({
              friendship: f,
              friendUserId: friendId,
              friendLogin: friendId.slice(0, 8) + "...",
              online: false,
            });
          }
        } catch {
          friendDisplays.push({
            friendship: f,
            friendUserId: friendId,
            friendLogin: friendId.slice(0, 8) + "...",
            online: false,
          });
        }
      }
      setFriends(friendDisplays);

      // Fetch pending requests (only for own profile)
    } catch (err: any) {
      setError(err.message);
    }
  }, []);

  const fetchPending = useCallback(async (uid: string) => {
    const headers: HeadersInit = getToken()
      ? { Authorization: `Bearer ${getToken()}` }
      : {};
    try {
      const [recvRes, sentRes] = await Promise.all([
        fetch(buildUrl(`/api/friends/user/${uid}/pending`), { headers }),
        fetch(buildUrl(`/api/friends/user/${uid}/sent`), { headers }),
      ]);
      setPendingReceived(recvRes.ok ? await recvRes.json() : []);
      setPendingSent(sentRes.ok ? await sentRes.json() : []);
    } catch {
      // non-fatal
    }
  }, []);

  // ── Init ───────────────────────────────────────────────────────────────

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);

      const authUser = await getCurrentUser();
      if (authUser) {
        setCurrentUserId(authUser.id);

        // Send heartbeat for online tracking
        fetch(buildUrl(`/api/users/${authUser.id}/heartbeat`), {
          method: "PATCH",
          headers: authHeaders(),
        }).catch(() => {});
      }

      const uid = userId ?? authUser?.id;
      if (!uid) {
        setError("No user ID — please log in");
        setLoading(false);
        return;
      }

      await fetchProfile(uid);

      // Own profile extras
      if (!userId || userId === authUser?.id) {
        await fetchPending(uid);
        // Load all users for friend search
        try {
          const headers: HeadersInit = getToken()
            ? { Authorization: `Bearer ${getToken()}` }
            : {};
          const allRes = await fetch(buildUrl("/api/users"), { headers });
          if (allRes.ok) {
            const all = await allRes.json();
            setAllUsers(
              Array.isArray(all)
                ? all.map((u: any) => ({ id: u.id, login: u.login }))
                : [],
            );
          }
        } catch {
          // non-fatal
        }
      }

      setLoading(false);
    })();
  }, [userId, fetchProfile, fetchPending]);

  // ── Heartbeat interval ─────────────────────────────────────────────────

  useEffect(() => {
    if (!currentUserId) return;
    const interval = setInterval(() => {
      fetch(buildUrl(`/api/users/${currentUserId}/heartbeat`), {
        method: "PATCH",
        headers: authHeaders(),
      }).catch(() => {});
    }, 60_000); // every 60s
    return () => clearInterval(interval);
  }, [currentUserId]);

  // ── Actions ────────────────────────────────────────────────────────────

  const handleUpdateStatus = async () => {
    if (!currentUserId) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(buildUrl(`/api/users/${currentUserId}/profile`), {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ statusMessage: statusDraft || null }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setSuccess("Status updated");
      await fetchProfile(currentUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentUserId || !e.target.files?.[0]) return;
    setError(null);
    setSuccess(null);

    const file = e.target.files[0];
    if (file.size > 500_000) {
      setError("Avatar too large (max 500KB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const res = await fetch(buildUrl(`/api/users/${currentUserId}/avatar`), {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ avatar: base64 }),
        });
        if (!res.ok) throw new Error("Failed to upload avatar");
        setSuccess("Avatar uploaded");
        await fetchProfile(currentUserId);
      } catch (err: any) {
        setError(err.message);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = async () => {
    if (!currentUserId) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(buildUrl(`/api/users/${currentUserId}/avatar`), {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to remove avatar");
      setSuccess("Avatar reverted to intra default");
      await fetchProfile(currentUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSendFriendRequest = async (addresseeId: string) => {
    if (!currentUserId) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(buildUrl("/api/friends/request"), {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          requesterId: currentUserId,
          addresseeId,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to send friend request");
      }
      setSuccess("Friend request sent");
      if (targetUserId) {
        await fetchPending(targetUserId);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAcceptRequest = async (friendshipId: string) => {
    if (!currentUserId) return;
    setError(null);
    try {
      const res = await fetch(buildUrl(`/api/friends/${friendshipId}/accept`), {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ userId: currentUserId }),
      });
      if (!res.ok) throw new Error("Failed to accept request");
      setSuccess("Friend request accepted");
      if (targetUserId) {
        await fetchProfile(targetUserId);
        await fetchPending(targetUserId);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRejectRequest = async (friendshipId: string) => {
    if (!currentUserId) return;
    setError(null);
    try {
      const res = await fetch(buildUrl(`/api/friends/${friendshipId}/reject`), {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ userId: currentUserId }),
      });
      if (!res.ok) throw new Error("Failed to reject request");
      setSuccess("Friend request rejected");
      if (targetUserId) {
        await fetchPending(targetUserId);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRemoveFriend = async (friendshipId: string) => {
    if (!currentUserId) return;
    setError(null);
    try {
      const res = await fetch(buildUrl(`/api/friends/${friendshipId}`), {
        method: "DELETE",
        headers: authHeaders(),
        body: JSON.stringify({ userId: currentUserId }),
      });
      if (res.status !== 204 && !res.ok) throw new Error("Failed to remove friend");
      setSuccess("Friend removed");
      if (targetUserId) {
        await fetchProfile(targetUserId);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  // ── Search & filter users for friend request ───────────────────────────

  const friendIds = new Set(friends.map((f) => f.friendUserId));
  const pendingSentIds = new Set(pendingSent.map((p) => p.addresseeId));
  const pendingReceivedIds = new Set(pendingReceived.map((p) => p.requesterId));

  const filteredSearchUsers = allUsers.filter((u) => {
    if (u.id === currentUserId) return false;
    if (friendIds.has(u.id)) return false;
    if (!searchLogin) return false;
    return u.login.toLowerCase().includes(searchLogin.toLowerCase());
  });

  // ── Render ─────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="profile-container">Loading...</div>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <Navbar />
        <div className="profile-container">
          {error && <div className="profile-error">{error}</div>}
          <p>No profile data available. Are you logged in?</p>
          <button className="nav-back" onClick={() => navigate("/home")}>
            ← Back to Home
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="profile-container">

        {/* Back nav for other profiles */}
        {userId && userId !== currentUserId && (
          <button className="nav-back" onClick={() => navigate("/profile")}>
            ← My Profile
          </button>
        )}

        {/* Messages */}
        {error && <div className="profile-error">{error}</div>}
        {success && <div className="profile-success">{success}</div>}

        {/* ── Header ── */}
        <div className="profile-header">
          {profile.avatar ? (
            <img src={profile.avatar} alt="avatar" className="profile-avatar" />
          ) : (
            <div className="profile-avatar-placeholder">?</div>
          )}
          <div className="profile-identity">
            <p className="profile-login">
              <span
                className={`profile-online-badge ${profile.online ? "online" : "offline"}`}
              />
              {profile.login}
              {profile.online ? " (online)" : " (offline)"}
            </p>
            <p className="profile-status">
              {profile.statusMessage || "No status message"}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: "#888" }}>
              {profile.displayName}
            </p>
          </div>
        </div>

        {/* ── Own profile: edit actions ── */}
        {isOwn && (
          <>
            <div className="p-section-header">edit profile</div>

            {/* Status message */}
            <div className="profile-actions">
              <input
                type="text"
                placeholder="Status message (max 280 chars)"
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value)}
                maxLength={280}
              />
              <button onClick={handleUpdateStatus}>Update Status</button>
            </div>

            {/* Avatar upload */}
            <div className="profile-actions">
              <input
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                onChange={handleAvatarUpload}
              />
              {profile.customAvatar && (
                <button onClick={handleRemoveAvatar}>
                  Revert to Intra Avatar
                </button>
              )}
            </div>
          </>
        )}

        {/* ── Profile Data (from 42 Intra) ── */}
        <div className="p-section-header">accounts_db — profile data</div>

        <Block title="Identity" rows={[
          ["id", profile.id],
          ["login", profile.login],
          ["displayName", profile.displayName],
          ["imageUrl (intra)", profile.imageUrl],
          ["customAvatar", profile.customAvatar ? "(base64 uploaded)" : "—"],
          ["statusMessage", profile.statusMessage],
          ["online", String(profile.online)],
          ["lastSeenAt", fmt(profile.lastSeenAt)],
        ]} />

        <Block title="42 Intra Data" rows={[
          ["firstName", profile.profileData.firstName],
          ["lastName", profile.profileData.lastName],
          ["cursusLevel", profile.profileData.cursusLevel],
          ["coalition", profile.profileData.coalition],
          ["wallet", profile.profileData.wallet],
          ["correctionPoints", profile.profileData.correctionPoints],
          ["poolYear", profile.profileData.poolYear],
          ["poolMonth", profile.profileData.poolMonth],
          ["isStaff", String(profile.profileData.isStaff)],
          ["customizationPoints", profile.customizationPoints],
        ]} />

        {profile.profileData.approvedProjects?.length > 0 && (
          <Block
            title={`Approved Projects (${profile.profileData.approvedProjects.length})`}
            rows={profile.profileData.approvedProjects.map((p) => [
              p.name,
              p.finalMark != null ? p.finalMark : "—",
            ])}
          />
        )}

        <Block title="Timestamps" rows={[
          ["createdAt", fmt(profile.createdAt)],
        ]} />

        {/* ── Characters (from player_db) ── */}
        <div className="p-section-header">player_db — characters</div>

        {characters.length > 0 ? (
          characters.map((c) => (
            <Block
              key={c.id}
              title={`${c.name} — ${c.className}`}
              rows={[
                ["str", c.str],
                ["dex", c.dex],
                ["int", c.int],
                ["con", c.con],
                ["melee", c.melee],
                ["ranged", c.ranged],
                ["magic", c.magic],
                ["maxHP", c.maxHP],
                ["currentHP", c.currentHP],
                ["magicPoints", c.magicPoints],
              ]}
            />
          ))
        ) : (
          <div className="p-block"><div style={{ padding: "6px 10px" }}>No characters</div></div>
        )}

        {/* ── Friends (from friends_db) ── */}
        <div className="p-section-header">friends_db — friends ({friends.length})</div>

        <div className="p-block">
          {friends.length > 0 ? (
            <ul className="friends-list">
              {friends.map((f) => (
                <li key={f.friendship.id}>
                  <span>
                    <span
                      className={`profile-online-badge ${f.online ? "online" : "offline"}`}
                    />
                    <span
                      className="friend-login"
                      onClick={() => navigate(`/profile/${f.friendUserId}`)}
                    >
                      {f.friendLogin}
                    </span>
                    {f.online ? " (online)" : " (offline)"}
                  </span>
                  {isOwn && (
                    <button
                      className="btn-remove"
                      onClick={() => handleRemoveFriend(f.friendship.id)}
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div style={{ padding: "6px 10px" }}>No friends yet</div>
          )}
        </div>

        {/* ── Own profile: pending requests ── */}
        {isOwn && (
          <>
            {/* Pending received */}
            {pendingReceived.length > 0 && (
              <>
                <div className="p-section-header">
                  pending requests received ({pendingReceived.length})
                </div>
                <div className="p-block">
                  <ul className="friends-list">
                    {pendingReceived.map((p) => {
                      const senderLogin =
                        allUsers.find((u) => u.id === p.requesterId)?.login ??
                        p.requesterId.slice(0, 8) + "...";
                      return (
                        <li key={p.id}>
                          <span
                            className="friend-login"
                            onClick={() => navigate(`/profile/${p.requesterId}`)}
                          >
                            {senderLogin}
                          </span>
                          <div className="pending-actions">
                            <button
                              className="btn-accept"
                              onClick={() => handleAcceptRequest(p.id)}
                            >
                              Accept
                            </button>
                            <button
                              className="btn-reject"
                              onClick={() => handleRejectRequest(p.id)}
                            >
                              Reject
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            )}

            {/* Pending sent */}
            {pendingSent.length > 0 && (
              <>
                <div className="p-section-header">
                  pending requests sent ({pendingSent.length})
                </div>
                <div className="p-block">
                  <ul className="friends-list">
                    {pendingSent.map((p) => {
                      const addrLogin =
                        allUsers.find((u) => u.id === p.addresseeId)?.login ??
                        p.addresseeId.slice(0, 8) + "...";
                      return (
                        <li key={p.id}>
                          <span
                            className="friend-login"
                            onClick={() => navigate(`/profile/${p.addresseeId}`)}
                          >
                            {addrLogin}
                          </span>
                          <span style={{ color: "#888", fontSize: 11 }}>pending...</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            )}

            {/* Search to add friends */}
            <div className="p-section-header">add friend</div>
            <div className="search-section">
              <input
                type="text"
                placeholder="Search by login..."
                value={searchLogin}
                onChange={(e) => setSearchLogin(e.target.value)}
              />
            </div>

            {filteredSearchUsers.length > 0 && (
              <div className="p-block">
                <ul className="friends-list">
                  {filteredSearchUsers.slice(0, 10).map((u) => (
                    <li key={u.id}>
                      <span
                        className="friend-login"
                        onClick={() => navigate(`/profile/${u.id}`)}
                      >
                        {u.login}
                      </span>
                      {pendingSentIds.has(u.id) ? (
                        <span style={{ color: "#888", fontSize: 11 }}>request sent</span>
                      ) : pendingReceivedIds.has(u.id) ? (
                        <span style={{ color: "#888", fontSize: 11 }}>
                          pending (received)
                        </span>
                      ) : (
                        <button
                          className="btn-add"
                          onClick={() => handleSendFriendRequest(u.id)}
                        >
                          Add Friend
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {/* ── Not own profile: add friend button ── */}
        {!isOwn && currentUserId && targetUserId && (
          <>
            {friendIds.has(targetUserId) ? (
              <div className="p-block">
                <div style={{ padding: "6px 10px", color: "#27ae60" }}>
                  ✓ You are friends
                </div>
              </div>
            ) : (
              <div className="profile-actions">
                <button
                  className="btn-add"
                  onClick={() => handleSendFriendRequest(targetUserId)}
                >
                  Send Friend Request
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
