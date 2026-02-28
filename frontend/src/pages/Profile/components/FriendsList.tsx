// frontend/src/pages/Profile/components/FriendsList.tsx
//
// Accepted friends — shows max 6, with "Show more" to expand.
// Compact display with online badges.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { FriendDisplay } from "../types";

const INITIAL_COUNT = 6;

interface Props {
  friends: FriendDisplay[];
  isOwn: boolean;
  onRemoveFriend: (friendshipId: string) => Promise<void>;
}

export default function FriendsList({ friends, isOwn, onRemoveFriend }: Props) {
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? friends : friends.slice(0, INITIAL_COUNT);
  const hasMore = friends.length > INITIAL_COUNT;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/80 backdrop-blur">
      <div className="flex items-center justify-between border-b border-gray-700 bg-gray-700/40 px-4 py-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Friends
        </h3>
        <span className="rounded-full bg-gray-700 px-2 py-0.5 text-xs text-gray-400">
          {friends.length}
        </span>
      </div>

      {friends.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-gray-500">
          No friends yet
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-px bg-gray-700/20">
            {visible.map((f) => (
              <div
                key={f.friendship.id}
                className="flex items-center justify-between bg-gray-800/90 px-3 py-2.5"
              >
                <button
                  onClick={() => navigate(`/profile/${f.friendUserId}`)}
                  className="flex items-center gap-2 text-sm text-gray-300 transition hover:text-white"
                >
                  <span
                    className={`inline-block h-2 w-2 flex-shrink-0 rounded-full ${
                      f.online
                        ? "bg-green-400 shadow-[0_0_4px_rgba(74,222,128,0.5)]"
                        : "bg-gray-500"
                    }`}
                  />
                  <span className="truncate">{f.friendLogin}</span>
                </button>

                {isOwn && (
                  <div className="ml-1 flex flex-shrink-0 items-center gap-0.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.dispatchEvent(
                          new CustomEvent("chat:open", {
                            detail: { userId: f.friendUserId },
                          }),
                        );
                      }}
                      className="rounded p-1 text-gray-600 transition hover:bg-indigo-900/30 hover:text-indigo-400"
                      title="Send message"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onRemoveFriend(f.friendship.id)}
                      className="rounded p-1 text-gray-600 transition hover:bg-red-900/30 hover:text-red-400"
                      title="Remove friend"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {hasMore && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full border-t border-gray-700 py-2.5 text-xs transition hover:bg-gray-700/30"
              style={{ color: "var(--accent)" }}
            >
              {showAll
                ? "Show less"
                : `Show all ${friends.length} friends`}
            </button>
          )}
        </>
      )}
    </div>
  );
}
