"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, UserMinus, UserRoundCheck, XCircle } from "lucide-react";

type RegistrationRow = {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rosterMember: {
    id: string;
    fullName: string;
    rollNumber: string | null;
  };
};

type Overview = {
  event: {
    matchingStatus: "NOT_GENERATED" | "GENERATED";
  } | null;
  totalRosterMembers: number;
  registeredStudents: number;
  pendingRegistrations: number;
  approvedRegistrations: number;
  rejectedRegistrations: number;
  studentsNotRegistered: number;
  registrations: RegistrationRow[];
};

export default function RegistrationsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [savingRegistrationId, setSavingRegistrationId] = useState<string | null>(null);

  async function loadOverview() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/registrations");
      const payload = await response.json();
      if (response.ok) setOverview(payload.data);
      else setError(payload.error?.message ?? "Could not load registrations.");
    } catch {
      setError("Could not load registrations. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/registrations")
      .then(async (response) => {
        const payload = await response.json();
        if (cancelled) return;
        if (response.ok) setOverview(payload.data);
        else setError(payload.error?.message ?? "Could not load registrations.");
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not load registrations. Check your connection and try again.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function updateStatus(
    registrationId: string,
    status: "PENDING" | "APPROVED" | "REJECTED",
  ) {
    const registration = overview?.registrations.find((item) => item.id === registrationId);
    if (!registration || registration.status === status) return;
    if (overview?.event?.matchingStatus === "GENERATED") {
      setError("Registration changes are locked because matching has been finalized.");
      return;
    }
    if (!window.confirm(`Change ${registration.rosterMember.fullName}'s status to ${status.toLowerCase()}?`)) {
      return;
    }
    setError("");
    setMessage("");
    setSavingRegistrationId(registrationId);
    try {
      const response = await fetch(`/api/admin/registrations/${registrationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Could not update registration.");
        return;
      }
      setMessage("Registration status updated.");
      await loadOverview();
    } catch {
      setError("Could not update registration. Check your connection and try again.");
    } finally {
      setSavingRegistrationId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-20 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <header>
          <p className="label text-[#762D39]">Registration overview</p>
          <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">
            Student participation.
          </h1>
        </header>
        {message && <p role="status" className="mt-6 border-l-2 border-[#142D27] bg-[#FFF9F0] px-5 py-4 text-sm text-[#142D27]">{message}</p>}
        {error && <p role="alert" className="mt-6 border-l-2 border-[#762D39] bg-[#FFF9F0] px-5 py-4 text-sm text-[#762D39]">{error}</p>}
        {overview?.event?.matchingStatus === "GENERATED" && (
          <p role="status" className="mt-6 border-l-2 border-[#142D27] bg-[#FFF9F0] px-5 py-4 text-sm text-[#142D27]">
            Matching is finalized. Registration statuses are locked.
          </p>
        )}
        {loading ? (
          <p className="mt-10 text-sm text-[#18212B]/55">Loading registrations…</p>
        ) : overview ? (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                { label: "Roster", value: overview.totalRosterMembers, icon: UserRoundCheck },
                { label: "Registered", value: overview.registeredStudents, icon: UserRoundCheck },
                { label: "Pending", value: overview.pendingRegistrations, icon: Clock3 },
                { label: "Approved", value: overview.approvedRegistrations, icon: CheckCircle2 },
                { label: "Rejected", value: overview.rejectedRegistrations, icon: XCircle },
                { label: "Not registered", value: overview.studentsNotRegistered, icon: UserMinus },
              ].map(({ label, value, icon: Icon }) => (
                <article key={label} className="bg-[#FFF9F0] p-5">
                  <Icon size={18} className="text-[#A9874F]" aria-hidden="true" />
                  <p className="label mt-5 text-[#762D39]">{label}</p>
                  <p className="font-editorial mt-2 text-4xl text-[#421522]">{value}</p>
                </article>
              ))}
            </section>
            <section className="mt-6 border border-[#421522]/10 bg-[#FFF9F0] p-5 sm:p-7">
              <h2 className="font-editorial text-3xl text-[#421522]">Registration requests</h2>
              {overview.registrations.length === 0 ? (
                <p className="py-10 text-sm text-[#18212B]/55">No student registrations have been submitted.</p>
              ) : (
                <div className="mt-5 divide-y divide-[#421522]/10">
                  {overview.registrations.map((registration) => (
                    <article key={registration.id} className="grid gap-4 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div>
                        <p className="font-editorial text-xl text-[#421522]">{registration.rosterMember.fullName}</p>
                        <p className="mt-1 text-xs text-[#18212B]/55">
                          Roll number: {registration.rosterMember.rollNumber || "Not available"}
                        </p>
                      </div>
                      <select
                        aria-label={`Registration status for ${registration.rosterMember.fullName}`}
                        value={registration.status}
                        disabled={
                          overview.event?.matchingStatus === "GENERATED" ||
                          savingRegistrationId !== null
                        }
                        onChange={(event) =>
                          updateStatus(
                            registration.id,
                            event.target.value as "PENDING" | "APPROVED" | "REJECTED",
                          )
                        }
                        className="min-h-12 border border-[#421522]/15 bg-white px-3 text-sm text-[#421522] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="APPROVED">Approved</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
