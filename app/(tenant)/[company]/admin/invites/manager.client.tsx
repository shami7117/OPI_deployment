// app/(tenant)/[company]/admin/invites/manager.client.tsx
"use client";

import { useEffect, useMemo, useState } from "react";

type Invite = {
  id: string;
  email: string;
  role: "EMPLOYEE" | "MANAGER" | "ADMIN" | "OWNER";
  status: "PENDING" | "CANCELED" | "ACCEPTED" | "EXPIRED";
  sentCount: number;
  lastSentAt: string;
  expiresAt: string;
  createdAt: string;
};

type StreamLite = { id: string; name: string; projectId: string };

export default function InvitesManager({
  companySlug,
  initialInvites,
  initialStreams,
}: {
  companySlug: string;
  initialInvites: Invite[];
  initialStreams: StreamLite[];
}) {
  const [invites, setInvites] = useState<Invite[]>(initialInvites || []);
  const [streams, setStreams] = useState<StreamLite[]>(initialStreams || []);
  const [loading, setLoading] = useState(false);

  // Form state
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Invite["role"]>("EMPLOYEE");
  const [selectedStreams, setSelectedStreams] = useState<string[]>([]);
  const [filter, setFilter] = useState("");

  const filteredStreams = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return streams;
    return streams.filter((s) => s.name.toLowerCase().includes(q));
  }, [streams, filter]);

  async function refreshInvites() {
    const res = await fetch(`/api/${companySlug}/admin/invites`);
    if (res.ok) {
      const data: Invite[] = await res.json();
      setInvites(data);
    }
  }

  async function createInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return alert("Email is required");

    setLoading(true);
    try {
      const res = await fetch(`/api/${companySlug}/admin/invites`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          role,
          streamIds: selectedStreams,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data?.error || "Failed to send invite");
      } else {
        setEmail("");
        setRole("EMPLOYEE");
        setSelectedStreams([]);
        await refreshInvites();
      }
    } finally {
      setLoading(false);
    }
  }

  async function action(inviteId: string, kind: "resend" | "cancel") {
    const res = await fetch(
      `/api/${companySlug}/admin/invites/${inviteId}/${kind}`,
      {
        method: "POST",
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(data?.error || `Failed to ${kind}`);
      return;
    }
    await refreshInvites();
  }

  function toggleStream(id: string) {
    setSelectedStreams((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  useEffect(() => {
    // If you navigate back here later, keep data fresh
    refreshInvites().catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      {/* Create/Send form */}
      <section className="border rounded p-4">
        <h2 className="font-medium mb-3">Create / Send invite</h2>
        <form onSubmit={createInvite} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border rounded px-3 py-2"
                placeholder="new.user@example.com"
              />
            </label>

            <label className="block">
              <span className="text-sm">Role</span>
              <select
                className="mt-1 w-full border rounded px-3 py-2"
                value={role}
                onChange={(e) => setRole(e.target.value as Invite["role"])}
              >
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="MANAGER">MANAGER</option>
                <option value="ADMIN">ADMIN</option>
                <option value="OWNER">OWNER</option>
              </select>
            </label>
          </div>

          <div className="block">
            <div className="flex items-center justify-between">
              <span className="text-sm">Attach to streams (optional)</span>
              <input
                className="border rounded px-2 py-1 text-sm"
                placeholder="Filter streams…"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
            <div className="mt-2 max-h-40 overflow-auto border rounded p-2 grid sm:grid-cols-2 gap-1">
              {filteredStreams.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedStreams.includes(s.id)}
                    onChange={() => toggleStream(s.id)}
                  />
                  <span className="truncate">{s.name}</span>
                </label>
              ))}
              {filteredStreams.length === 0 && (
                <div className="text-sm opacity-60">No streams found.</div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="border rounded px-4 py-2"
          >
            {loading ? "Sending…" : "Send invite"}
          </button>
        </form>
      </section>

      {/* Invites table */}
      <section className="border rounded p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-medium">Invites</h2>
          <button
            className="text-sm underline"
            onClick={() => refreshInvites()}
            title="Refresh"
          >
            Refresh
          </button>
        </div>

        <div className="overflow-auto">
          <table className="min-w-[860px] border">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-2 text-left">Email</th>
                <th className="p-2 text-left">Role</th>
                <th className="p-2 text-left">Status</th>
                <th className="p-2 text-left">Sent</th>
                <th className="p-2 text-left">Last Sent</th>
                <th className="p-2 text-left">Expires</th>
                <th className="p-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invites.map((i) => (
                <tr key={i.id} className="border-t">
                  <td className="p-2">{i.email}</td>
                  <td className="p-2">{i.role}</td>
                  <td className="p-2">{i.status}</td>
                  <td className="p-2">{i.sentCount}</td>
                  <td className="p-2">
                    {new Date(i.lastSentAt).toLocaleString()}
                  </td>
                  <td className="p-2">
                    {new Date(i.expiresAt).toLocaleString()}
                  </td>
                  <td className="p-2 space-x-2">
                    <button
                      className="border px-2 py-1 rounded disabled:opacity-50"
                      disabled={i.status !== "PENDING"}
                      onClick={() => action(i.id, "resend")}
                    >
                      Re-send
                    </button>
                    <button
                      className="border px-2 py-1 rounded disabled:opacity-50"
                      disabled={i.status !== "PENDING"}
                      onClick={() => action(i.id, "cancel")}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
              {invites.length === 0 && (
                <tr>
                  <td className="p-3" colSpan={7}>
                    No invites yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
