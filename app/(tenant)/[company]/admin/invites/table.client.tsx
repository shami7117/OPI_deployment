"use client";

type Invite = {
  id: string;
  email: string;
  status: "PENDING" | "CANCELED" | "ACCEPTED" | "EXPIRED";
  role: "EMPLOYEE" | "MANAGER" | "ADMIN" | "OWNER";
  sentCount: number;
  lastSentAt: string;
  expiresAt: string;
};

export default function InvitesTable({
  companySlug,
  invites,
}: {
  companySlug: string;
  invites: Invite[];
}) {
  async function act(id: string, action: "cancel" | "resend") {
    const url = `/${companySlug}/api/admin/invites/${id}/${action}`;
    const res = await fetch(url, { method: "POST" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || `Failed to ${action}`);
    } else {
      location.reload();
    }
  }

  return (
    <div className="overflow-auto">
      <table className="min-w-[760px] border">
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
              <td className="p-2">{new Date(i.lastSentAt).toLocaleString()}</td>
              <td className="p-2">{new Date(i.expiresAt).toLocaleString()}</td>
              <td className="p-2 space-x-2">
                <button className="border px-2 py-1 rounded disabled:opacity-50"
                        disabled={i.status !== "PENDING"}
                        onClick={() => act(i.id, "resend")}>
                  Re-send
                </button>
                <button className="border px-2 py-1 rounded disabled:opacity-50"
                        disabled={i.status !== "PENDING"}
                        onClick={() => act(i.id, "cancel")}>
                  Cancel
                </button>
              </td>
            </tr>
          ))}
          {invites.length === 0 && (
            <tr><td className="p-3" colSpan={7}>No invites yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
