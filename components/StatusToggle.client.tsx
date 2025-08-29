"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  companySlug: string;
  resource: "project" | "stream";
  resourceId: string;
  currentStatus: "ACTIVE" | "PAUSED" | "NON_ACTIVE";
  canChange: boolean;
  companyStatus: "ACTIVE" | "PAUSED" | "NON_ACTIVE";
};

export default function StatusToggle({
  companySlug, resource, resourceId, currentStatus, canChange, companyStatus,
}: Props) {
  const [busy, setBusy] = useState<null | "ACTIVE"|"PAUSED"|"NON_ACTIVE">(null);
  const router = useRouter();

  const endpoint =
    resource === "project"
      ? `/${companySlug}/api/projects/${resourceId}/status`
      : `/${companySlug}/api/streams/${resourceId}/status`;

  const disabledReason = !canChange
    ? "You don’t have permission to change status."
    : companyStatus === "NON_ACTIVE"
      ? "Company is deactivated; only admins/owners can adjust."
      : null;

  async function setStatus(next: "ACTIVE"|"PAUSED"|"NON_ACTIVE") {
    if (next === currentStatus) return;
    if (next === "NON_ACTIVE") {
      const ok = window.confirm("Set to NON_ACTIVE? Users only belonging here will be blocked from logging in.");
      if (!ok) return;
    }
    setBusy(next);
    try {
      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Failed to change status");
      } else {
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  }

  function Btn({ val, label }: { val: "ACTIVE"|"PAUSED"|"NON_ACTIVE"; label: string }) {
    const isCurr = currentStatus === val;
    const isBusy = busy === val;
    const disabled = !!disabledReason || isCurr || !!busy;
    return (
      <button
        type="button"
        className={`px-3 py-1 rounded border text-sm ${
          isCurr ? "opacity-60" : ""
        } ${val==="ACTIVE"?"border-green-400":val==="PAUSED"?"border-yellow-400":"border-red-400"}`}
        disabled={disabled}
        title={disabled ? disabledReason ?? "" : ""}
        onClick={() => setStatus(val)}
      >
        {isBusy ? "…" : label}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Btn val="ACTIVE" label="Activate" />
      <Btn val="PAUSED" label="Pause" />
      <Btn val="NON_ACTIVE" label="Deactivate" />
    </div>
  );
}
