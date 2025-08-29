"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

function AcceptInviteContent() {
  const sp = useSearchParams();
  const token = sp.get("token") || "";
  const next = sp.get("next") || "/";
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { setErr("Missing invite token"); return; }
    (async () => {
      setBusy(true);
      const res = await fetch("/api/invites/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json().catch(() => ({}));
      setBusy(false);
      if (!res.ok) setErr(data?.error || "Could not accept invite");
      else setOk(true);
    })();
  }, [token]);

  if (busy) return <main className="p-6">Preparing your account…</main>;
  if (err) return <main className="p-6 text-red-600">Error: {err}</main>;
  if (!ok) return null;

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Invitation accepted</h1>
      <p>Finish by signing in with your account.</p>
      <div className="flex gap-3">
        <button className="border px-4 py-2 rounded"
                onClick={() => signIn("google", { callbackUrl: next })}>
          Continue with Google
        </button>
        <button className="border px-4 py-2 rounded"
                onClick={() => signIn("azure-ad", { callbackUrl: next })}>
          Continue with Microsoft
        </button>
      </div>
    </main>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<main className="p-6">Loading...</main>}>
      <AcceptInviteContent />
    </Suspense>
  );
}