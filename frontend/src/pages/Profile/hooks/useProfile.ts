// frontend/src/pages/Profile/hooks/useProfile.ts
//
// Central hook for the Profile module.
// Owns ALL state, fetching, heartbeat, and friend-action logic.
// Components receive data + callbacks via props — zero API awareness.

import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../lib/api";
import { getCurrentUser } from "../../../lib/auth";
import type {
  ProfileData,
  CharacterData,
  FriendshipData,
  FriendDisplay,
  BasicUser,
  PrivacySettings,
} from "../types";

// ── Internal helpers ────────────────────────────────────────────────────────

async function json<T>(res: Response): Promise<T> {
  return res.json() as Promise<T>;
}

// ── Hook ────────────────────────────────────────────────────────────────────

export function useProfile(userId?: string) {
  // Core state
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [friends, setFriends] = useState<FriendDisplay[]>([]);
  const [pendingReceived, setPendingReceived] = useState<FriendshipData[]>([]);
  const [pendingSent, setPendingSent] = useState<FriendshipData[]>([]);
  const [allUsers, setAllUsers] = useState<BasicUser[]>([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isOwn = !userId || userId === currentUserId;
  const targetUserId = userId ?? currentUserId;

  // ── Fetchers ────────────────────────────────────────────────────────────

  const fetchProfile = useCallback(async (uid: string) => {
    try {
      const profileRes = await apiFetch(`/api/users/${uid}/public-profile`);
      if (!profileRes.ok) throw new Error("Failed to fetch profile");
      const data = await json<ProfileData>(profileRes);
      setProfile(data);

      const charsRes = await apiFetch(`/api/player/characters/by-user/${uid}`);
      const charData = charsRes.ok ? await charsRes.json() : [];
      setCharacters(Array.isArray(charData) ? charData : charData ? [charData] : []);

      // Friends
      const friendsRes = await apiFetch(`/api/friends/user/${uid}`);
      const friendships: FriendshipData[] = friendsRes.ok
        ? await friendsRes.json()
        : [];

      const displays: FriendDisplay[] = [];
      for (const f of friendships) {
        const friendId = f.requesterId === uid ? f.addresseeId : f.requesterId;
        try {
          const fpRes = await apiFetch(`/api/users/${friendId}/public-profile`);
          if (fpRes.ok) {
            const fp = await fpRes.json();
            displays.push({
              friendship: f,
              friendUserId: friendId,
              friendLogin: fp.login,
              online: fp.online,
            });
          } else {
            displays.push({
              friendship: f,
              friendUserId: friendId,
              friendLogin: friendId.slice(0, 8) + "…",
              online: false,
            });
          }
        } catch {
          displays.push({
            friendship: f,
            friendUserId: friendId,
            friendLogin: friendId.slice(0, 8) + "…",
            online: false,
          });
        }
      }
      setFriends(displays);
    } catch (err: any) {
      setError(err.message);
    }
  }, []);

  const fetchPending = useCallback(async (uid: string) => {
    try {
      const [recvRes, sentRes] = await Promise.all([
        apiFetch(`/api/friends/user/${uid}/pending`),
        apiFetch(`/api/friends/user/${uid}/sent`),
      ]);
      setPendingReceived(recvRes.ok ? await recvRes.json() : []);
      setPendingSent(sentRes.ok ? await sentRes.json() : []);
    } catch {
      // non-fatal
    }
  }, []);

  // ── Init ────────────────────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);

      const authUser = await getCurrentUser();
      if (cancelled) return;

      if (authUser) {
        setCurrentUserId(authUser.id);
        // Heartbeat
        apiFetch(`/api/users/${authUser.id}/heartbeat`, { method: "PATCH" }).catch(
          () => {},
        );
      }

      const uid = userId ?? authUser?.id;
      if (!uid) {
        setError("No user ID — please log in");
        setLoading(false);
        return;
      }

      await fetchProfile(uid);
      if (cancelled) return;

      // Own-profile extras
      if (!userId || userId === authUser?.id) {
        await fetchPending(uid);
        try {
          const allRes = await apiFetch("/api/users");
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
      } else if (authUser?.id) {
        // Viewing another profile: fetch own pending to know friend/request status
        await fetchPending(authUser.id);
      }

      if (!cancelled) setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, fetchProfile, fetchPending]);

  // ── Heartbeat interval ──────────────────────────────────────────────────

  useEffect(() => {
    if (!currentUserId) return;
    const id = setInterval(() => {
      apiFetch(`/api/users/${currentUserId}/heartbeat`, { method: "PATCH" }).catch(
        () => {},
      );
    }, 60_000);
    return () => clearInterval(id);
  }, [currentUserId]);

  // ── Notification helpers ────────────────────────────────────────────────

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  // ── Actions ─────────────────────────────────────────────────────────────

  const updateStatus = async (statusMessage: string | null) => {
    if (!currentUserId) return;
    clearMessages();
    try {
      const res = await apiFetch(`/api/users/${currentUserId}/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusMessage }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setSuccess("Status updated");
      await fetchProfile(currentUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const uploadAvatar = async (base64: string) => {
    if (!currentUserId) return;
    clearMessages();
    try {
      const res = await apiFetch(`/api/users/${currentUserId}/avatar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: base64 }),
      });
      if (!res.ok) throw new Error("Failed to upload avatar");
      setSuccess("Avatar uploaded");
      await fetchProfile(currentUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const removeAvatar = async () => {
    if (!currentUserId) return;
    clearMessages();
    try {
      const res = await apiFetch(`/api/users/${currentUserId}/avatar`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove avatar");
      setSuccess("Avatar reverted to intra default");
      await fetchProfile(currentUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const sendFriendRequest = async (addresseeId: string) => {
    if (!currentUserId) return;
    clearMessages();
    try {
      const res = await apiFetch("/api/friends/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requesterId: currentUserId, addresseeId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to send friend request");
      }
      setSuccess("Friend request sent");
      if (targetUserId) await fetchPending(targetUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const acceptRequest = async (friendshipId: string) => {
    if (!currentUserId || !targetUserId) return;
    clearMessages();
    try {
      const res = await apiFetch(`/api/friends/${friendshipId}/accept`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      });
      if (!res.ok) throw new Error("Failed to accept request");
      setSuccess("Friend request accepted");
      await fetchProfile(targetUserId);
      await fetchPending(targetUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const rejectRequest = async (friendshipId: string) => {
    if (!currentUserId || !targetUserId) return;
    clearMessages();
    try {
      const res = await apiFetch(`/api/friends/${friendshipId}/reject`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      });
      if (!res.ok) throw new Error("Failed to reject request");
      setSuccess("Friend request rejected");
      await fetchPending(targetUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const removeFriend = async (friendshipId: string) => {
    if (!currentUserId || !targetUserId) return;
    clearMessages();
    try {
      const res = await apiFetch(`/api/friends/${friendshipId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      });
      if (res.status !== 204 && !res.ok) throw new Error("Failed to remove friend");
      setSuccess("Friend removed");
      await fetchProfile(targetUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const updatePrivacySettings = async (settings: Partial<PrivacySettings>) => {
    if (!currentUserId) return;
    clearMessages();
    try {
      const res = await apiFetch(`/api/users/${currentUserId}/privacy-settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Failed to update privacy settings");
      setSuccess("Privacy settings updated");
      await fetchProfile(currentUserId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // ── Derived data ────────────────────────────────────────────────────────

  const friendIds = new Set(friends.map((f) => f.friendUserId));
  const pendingSentIds = new Set(pendingSent.map((p) => p.addresseeId));
  const pendingReceivedIds = new Set(pendingReceived.map((p) => p.requesterId));

  // When viewing another profile, determine if we are friends with them
  // friendIds is the set of the *target user's* friends
  const isFriend = !isOwn && currentUserId ? friendIds.has(currentUserId) : false;

  return {
    // State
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

    // Derived
    friendIds,
    pendingSentIds,
    pendingReceivedIds,
    isFriend,

    // Actions
    updateStatus,
    uploadAvatar,
    removeAvatar,
    sendFriendRequest,
    acceptRequest,
    rejectRequest,
    removeFriend,
    updatePrivacySettings,
  };
}
