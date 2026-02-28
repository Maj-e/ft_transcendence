// frontend/src/pages/Profile/components/FriendSearch.tsx
//
// Collapsible search — hidden by default, opens on click.
// Search users by login and send friend requests.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { BasicUser } from "../types";

interface Props {
  allUsers: BasicUser[];
  currentUserId: string;
  friendIds: Set<string>;
  pendingSentIds: Set<string>;
  pendingReceivedIds: Set<string>;
  onSendRequest: (addresseeId: string) => Promise<void>;
}

export default function FriendSearch({
  allUsers,
  currentUserId,
  friendIds,
  pendingSentIds,
  pendingReceivedIds,
  onSendRequest,
}: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = allUsers.filter((u) => {
    if (u.id === currentUserId) return false;
    if (friendIds.has(u.id)) return false;
    if (!query) return false;
    return u.login.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div className="overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/80 backdrop-blur">
      {/* Collapsible header */}
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between border-b border-gray-700 bg-gray-700/40 px-4 py-2.5 text-left transition hover:bg-gray-700/60"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Add Friend
        </h3>
        <svg
          className={`h-4 w-4 text-gray-500 transition ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div>
          <div className="p-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by login…"
              autoFocus
              className="w-full rounded-lg border border-gray-600 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none"
              style={{ borderColor: query ? "var(--accent)" : undefined }}
            />
          </div>

          {results.length > 0 && (
            <div className="divide-y divide-gray-700/50">
              {results.slice(0, 8).map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between px-4 py-2"
                >
                  <button
                    onClick={() => navigate(`/profile/${u.id}`)}
                    className="text-sm text-gray-300 hover:text-white"
                  >
                    {u.login}
                  </button>

                  {pendingSentIds.has(u.id) ? (
                    <span className="text-xs italic text-gray-500">sent</span>
                  ) : pendingReceivedIds.has(u.id) ? (
                    <span className="text-xs italic text-gray-500">
                      pending
                    </span>
                  ) : (
                    <button
                      onClick={() => onSendRequest(u.id)}
                      className="rounded px-2.5 py-1 text-xs font-medium text-white transition hover:opacity-80"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      Add
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
