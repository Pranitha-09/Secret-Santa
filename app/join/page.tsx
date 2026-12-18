"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Search, ShieldCheck } from "lucide-react";
import { ChristmasBackground } from "@/components/shared/christmas-background";

export default function JoinPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [rosterNames, setRosterNames] = useState<
    Array<{ id: string; fullName: string; rollNumber: string | null }>
  >([]);
  const [eventId, setEventId] = useState("");
  const [registrationStatus, setRegistrationStatus] = useState("NOT_OPEN");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);
  const filteredNames = rosterNames.filter((name) =>
    name.fullName.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/events/active")
      .then(async (response) => {
        const payload = await response.json();
        if (cancelled) return;
        if (response.ok) {
          setEventId(payload.data.event?.id ?? "");
          setRegistrationStatus(payload.data.event?.registrationStatus ?? "NOT_OPEN");
          setRosterNames(payload.data.roster);
        } else {
          setError("Registration details could not be loaded.");
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Registration details could not be loaded.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function continueRegistration() {
    if (!selected || !eventId || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setError("");
    setConfirmation("");
    try {
      const response = await fetch("/api/public/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          rosterMemberId: selected,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Registration could not be completed.");
        return;
      }
      setConfirmation(
        "Registration submitted successfully. Your status is pending until an administrator approves it.",
      );
    } catch {
      setError("Registration could not be completed. Check your connection and try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section className="relative isolate min-h-[860px] px-5 pb-20 pt-32 sm:px-8">
      <ChristmasBackground variant="cream" atmosphere particles />
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[.72fr_1.28fr] lg:items-start">
        <aside className="lg:sticky lg:top-28">
          <p className="label text-[#762D39]">Participant registration</p>
          <h1 className="font-editorial mt-5 text-[54px] leading-[1] tracking-[-0.04em] text-[#421522] sm:text-[66px]">Find your name.</h1>
          <p className="mt-6 max-w-[420px] leading-8 text-[#18212B]/65">Only interested students participate. Select your name from the class roster, submit it for approval, and wait for the event to close.</p>
          <div className="mt-8 space-y-4 border-t border-[#421522]/12 pt-6 text-sm text-[#18212B]/70">
            <p className="flex gap-3"><Check size={17} className="mt-.5 text-[#A9874F]" /> One registration per roster name</p>
            <p className="flex gap-3"><ShieldCheck size={17} className="mt-.5 text-[#A9874F]" /> Registration requires admin approval</p>
          </div>
        </aside>
        <div className="border border-[#421522]/12 bg-[#FFF9F0] p-5 shadow-[0_24px_70px_rgba(84,27,42,.08)] sm:p-8">
          <label htmlFor="roster-search" className="label text-[#421522]">Class roster</label>
          <div className="relative mt-4">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A9874F]" aria-hidden="true" />
            <input
              id="roster-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search for your name"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              className="h-14 w-full border border-[#421522]/15 bg-white pl-12 pr-4 outline-none transition-colors focus:border-[#A9874F]"
            />
          </div>
          <div className="mt-6 min-h-[310px] border border-dashed border-[#A9874F]/35 bg-[#F4EADF]/45 p-4 sm:p-6">
            {loading ? (
              <p className="font-editorial text-2xl text-[#421522]">Loading the roster…</p>
            ) : rosterNames.length === 0 ? (
              <>
                <p className="font-editorial text-2xl text-[#421522]">Roster not yet loaded.</p>
                <p className="mt-3 max-w-[520px] text-sm leading-7 text-[#18212B]/55">The administrator has not published an active event roster yet.</p>
              </>
            ) : (
              <div className="max-h-[340px] space-y-2 overflow-y-auto" role="listbox" aria-label="Class roster results">
                {filteredNames.map((name) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected === name.id}
                    key={name.id}
                    onClick={() => setSelected(name.id)}
                    className={`flex min-h-14 w-full items-center justify-between border px-4 text-left text-sm transition-colors ${selected === name.id ? "border-[#421522] bg-[#421522] text-[#FFF9F0]" : "border-[#421522]/10 bg-[#FFF9F0] text-[#421522]"}`}
                  >
                    <span>{name.fullName}</span>
                    {selected === name.id && <Check size={18} aria-hidden="true" />}
                  </button>
                ))}
                {filteredNames.length === 0 && <p className="py-8 text-center text-sm text-[#18212B]/55">No matching roster name.</p>}
              </div>
            )}
          </div>
          {confirmation && <p role="status" className="mt-5 border-l-2 border-[#A9874F] pl-4 text-sm leading-7 text-[#18212B]/65">{confirmation}</p>}
          {error && <p role="alert" className="mt-5 border-l-2 border-[#762D39] pl-4 text-sm leading-7 text-[#762D39]">{error}</p>}
          {registrationStatus !== "OPEN" && (
            <p role="status" className="mt-5 border-l-2 border-[#A9874F] pl-4 text-sm leading-7 text-[#18212B]/65">
              Registration is currently {registrationStatus === "CLOSED" ? "closed" : "not open"}.
            </p>
          )}
          <div className="mobile-action-safe mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="min-h-11 text-sm text-[#18212B]/65"><input type="checkbox" checked={selected !== ""} onChange={(event) => { if (!event.target.checked) setSelected(""); }} className="mr-3 h-5 w-5 accent-[#421522]" />I confirm this is my name</label>
            <button type="button" onClick={continueRegistration} disabled={!selected || submitting || registrationStatus !== "OPEN"} className="min-h-14 w-full bg-[#421522] px-7 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:cursor-not-allowed disabled:opacity-35 sm:w-auto">{submitting ? "Submitting…" : "Continue for Approval"}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
