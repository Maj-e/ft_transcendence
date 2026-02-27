// frontend/src/pages/Profile/components/FriendRequests.tsx
//
// Collapsible pending friend requests (received + sent).
// Auto-opens when there are received requests. Badge counter in header.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { FriendshipData, BasicUser } from "../types";

interface Props {
  pendingReceived: FriendshipData[];
  pendingSent: FriendshipData[];
  allUsers: BasicUser[];
  onAccept: (id: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
}

export default function FriendRequests({
  pendingReceived,
  pendingSent,
  allUsers,
  onAccept,
  onReject,
}: Props) {
  const navigate = useNavigate();
  const total = pendingReceived.length + pendingSent.length;
  const [open, setOpen] = useState(pendingReceived.length > 0);

  const findLogin = (id: string) =>
    allUsers.find((u) => u.id === id)?.login ?? id.slice(0, 8) + "…";

  if (total === 0) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/80 backdrop-blur">
      {/* Collapsible header */}
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between border-b border-gray-700 bg-gray-700/40 px-4 py-2.5 text-left transition hover:bg-gray-700/60"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Pending Requests
        </h3>
        <div className="flex items-center gap-2">
          {pendingReceived.length > 0 && (
            <span
              className="rounded-full px-2 py-0.5 text-xs font-bold text-white"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {pendingReceived.length}
            </span>
          )}
          <svg
            className={`h-4 w-4 text-gray-500 transition ${open ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="divide-y divide-gray-700/50">
          {/* Received */}
          {pendingReceived.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between px-4 py-2.5"
            >
              <button
                onClick={() => navigate(`/profile/${p.requesterId}`)}
                className="text-sm text-gray-300 hover:text-white"
              >
                {findLogin(p.requesterId)}
              </button>
              <div className="flex gap-1">
                <button
                  onClick={() => onAccept(p.id)}
                  className="rounded bg-green-700 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-green-600"
                >
                  Accept
                </button>
                <button
                  onClick={() => onReject(p.id)}
                  className="rounded bg-red-800/60 px-2.5 py-1 text-xs font-medium text-red-300 transition hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}

          {/* Sent */}
          {pendingSent.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between px-4 py-2.5"
            >
              <button
                onClick={() => navigate(`/profile/${p.addresseeId}`)}
                className="text-sm text-gray-300 hover:text-white"
              >
                {findLogin(p.addresseeId)}
              </button>
              <span className="text-xs italic text-gray-500">sent</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
