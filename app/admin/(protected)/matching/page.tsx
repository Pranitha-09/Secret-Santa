"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, LockKeyhole, Shuffle, Users } from "lucide-react";

type Preview = {
  event: {
    id: string;
    title: string;
    edition: string | null;
    lifecycleStatus: "DRAFT" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
    registrationStatus: "NOT_OPEN" | "OPEN" | "CLOSED";
    matchingStatus: "NOT_GENERATED" | "GENERATED";
  };
  eligibleParticipantCount: number | null;
  validationStatus: "READY";
};

type Summary = {
  participantCount: number;
  assignmentCount: number;
  selfAssignmentCount: number;
  duplicateRecipientCount: number;
  unassignedParticipantCount: number;
};

export default function MatchingPage() {
  const [eventId, setEventId] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  async function loadPreview(selectedEventId: string) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/events/${selectedEventId}/matching/preview`,
      );
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Matching is not ready.");
        return;
      }
      setPreview(payload.data);
    } catch {
      setError("Could not load matching details. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/events")
      .then(async (response) => {
        const payload = await response.json();
        if (cancelled) return;
        if (!response.ok) {
          setError(payload.error?.message ?? "Could not load events.");
          setLoading(false);
          return;
        }
        const event =
          payload.data.events.find(
            (item: { lifecycleStatus: string }) => item.lifecycleStatus === "ACTIVE",
          ) ?? null;
        if (!event) {
          setError("No active event was found.");
          setLoading(false);
          return;
        }
        setEventId(event.id);
        if (event.matchingStatus === "GENERATED") {
          setPreview({
            event,
            eligibleParticipantCount: null,
            validationStatus: "READY",
          });
          setLoading(false);
          return;
        }
        await loadPreview(event.id);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load matching details.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function generate() {
    if (!eventId) return;
    if (
      !window.confirm(
        "Generate randomized Secret Santa assignments? The result will be finalized and cannot be regenerated.",
      )
    ) return;
    setGenerating(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/events/${eventId}/matching/generate`,
        { method: "POST" },
      );
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Matching could not be generated.");
        return;
      }
      setSummary(payload.data.summary);
      setPreview((current) =>
        current
          ? {
              ...current,
              event: { ...current.event, matchingStatus: "GENERATED" },
            }
          : current,
      );
    } catch {
      setError("Matching could not be generated. Check your connection and try again.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-20 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[980px]">
        <header>
          <p className="label text-[#762D39]">Matching engine</p>
          <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">
            Finalize the secret match.
          </h1>
        </header>

        {error && (
          <p role="alert" className="mt-6 border-l-2 border-[#762D39] bg-[#FFF9F0] px-5 py-4 text-sm text-[#762D39]">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-10 text-sm text-[#18212B]/55">Checking matching eligibility…</p>
        ) : preview ? (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Event", value: preview.event.title, icon: LockKeyhole },
                { label: "Registration", value: preview.event.registrationStatus, icon: Users },
                { label: "Eligible participants", value: preview.eligibleParticipantCount ?? "—", icon: Users },
                { label: "Matching", value: preview.event.matchingStatus, icon: Shuffle },
              ].map(({ label, value, icon: Icon }) => (
                <article key={label} className="bg-[#FFF9F0] p-5">
                  <Icon size={18} className="text-[#A9874F]" aria-hidden="true" />
                  <p className="label mt-5 text-[#762D39]">{label}</p>
                  <p className="mt-2 font-editorial text-2xl text-[#421522]">{value}</p>
                </article>
              ))}
            </section>

            <section className="mt-5 border border-[#421522]/10 bg-[#FFF9F0] p-5 sm:p-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 shrink-0 text-[#142D27]" aria-hidden="true" />
                <div>
                  <p className="label text-[#142D27]">Validation status</p>
                  <p className="mt-2 leading-7 text-[#18212B]/65">
                    {preview.event.matchingStatus === "GENERATED"
                      ? "Matching is finalized. Assignments remain private and cannot be changed."
                      : "Eligible approved participants are ready for a secure derangement."}
                  </p>
                </div>
              </div>
              {preview.event.matchingStatus !== "GENERATED" ? (
                <button
                  type="button"
                  onClick={generate}
                  disabled={generating}
                  className="mt-7 min-h-14 w-full bg-[#421522] px-7 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:opacity-50 sm:w-auto"
                >
                  {generating ? "Generating…" : "Generate Matching"}
                </button>
              ) : (
                <p className="mt-7 border-l-2 border-[#142D27] pl-4 text-sm text-[#142D27]">
                  Matching is finalized and cannot be regenerated.
                </p>
              )}
            </section>

            {summary && (
              <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  ["Participants", summary.participantCount],
                  ["Assignments", summary.assignmentCount],
                  ["Self assignments", summary.selfAssignmentCount],
                  ["Duplicate recipients", summary.duplicateRecipientCount],
                  ["Unassigned participants", summary.unassignedParticipantCount],
                ].map(([label, value]) => (
                  <article key={String(label)} className="bg-[#142D27] p-5 text-[#FFF9F0]">
                    <p className="text-xs text-[#FFF9F0]/60">{label}</p>
                    <p className="font-editorial mt-2 text-4xl">{value}</p>
                  </article>
                ))}
              </section>
            )}
          </>
        ) : !loading && !error ? (
          <p className="mt-10 text-sm text-[#18212B]/55">Matching is not ready.</p>
        ) : null}
      </div>
    </main>
  );
}
