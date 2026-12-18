"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, CircleStop, LockKeyhole, Play } from "lucide-react";

type EventRow = {
  id: string;
  title: string;
  edition: string | null;
  lifecycleStatus: "DRAFT" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
  registrationStatus: "NOT_OPEN" | "OPEN" | "CLOSED";
  matchingStatus: "NOT_GENERATED" | "GENERATED";
  _count: { roster: number; registrations: number };
};

export default function EventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [actingEventId, setActingEventId] = useState<string | null>(null);

  async function loadEvents() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/events");
      const payload = await response.json();
      if (response.ok) setEvents(payload.data.events);
      else setError(payload.error?.message ?? "Could not load events.");
    } catch {
      setError("Could not load events. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  async function action(eventId: string, action: "activate" | "open" | "close") {
    const confirmation =
      action === "close"
        ? "Close registration? This stops new participation."
        : action === "open"
          ? "Open registration now?"
          : "Activate this event? Registration will remain closed.";
    if (!window.confirm(confirmation)) return;
    setError("");
    setMessage("");
    setActingEventId(eventId);
    try {
      const response = await fetch(
        action === "activate"
          ? `/api/admin/events/${eventId}/activate`
          : `/api/admin/events/${eventId}/registration/${action}`,
        { method: "POST" },
      );
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Could not update the event.");
        return;
      }
      setMessage(
        action === "activate"
          ? "Event activated. Registration remains closed."
          : action === "open"
            ? "Registration opened."
            : "Registration closed.",
      );
      await loadEvents();
    } catch {
      setError("Could not update the event. Check your connection and try again.");
    } finally {
      setActingEventId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-20 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <header className="flex flex-col gap-5 border-b border-[#421522]/12 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label text-[#762D39]">Event management</p>
            <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">Events.</h1>
          </div>
          <Link href="/admin/events/new" className="min-h-12 bg-[#421522] px-5 flex items-center justify-center text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0]">Create Event</Link>
        </header>

        {message && <p role="status" className="mt-6 border-l-2 border-[#142D27] bg-[#FFF9F0] px-5 py-4 text-sm text-[#142D27]">{message}</p>}
        {error && <p role="alert" className="mt-6 border-l-2 border-[#762D39] bg-[#FFF9F0] px-5 py-4 text-sm text-[#762D39]">{error}</p>}

        <section className="mt-8 space-y-4">
          {loading ? (
            <p className="py-12 text-center text-sm text-[#18212B]/50">Loading events…</p>
          ) : events.length === 0 ? (
            <div className="border border-dashed border-[#A9874F]/50 bg-[#FFF9F0]/60 px-6 py-12 text-center">
              <CalendarDays className="mx-auto text-[#A9874F]" aria-hidden="true" />
              <p className="font-editorial mt-4 text-3xl text-[#421522]">No events yet.</p>
              <p className="mt-3 text-sm text-[#18212B]/55">Create the first event to begin event management.</p>
            </div>
          ) : events.map((event) => (
            <article key={event.id} className="border border-[#421522]/10 bg-[#FFF9F0] p-5 sm:p-7">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="label text-[#762D39]">{event.edition || "Class Edition"}</p>
                  <h2 className="font-editorial mt-3 text-4xl text-[#421522]">{event.title}</h2>
                  <div className="mt-5 flex flex-wrap gap-2 text-xs">
                    <span className="border border-[#421522]/15 px-3 py-2">Event: {event.lifecycleStatus}</span>
                    <span className="border border-[#A9874F]/30 px-3 py-2">Registration: {event.registrationStatus}</span>
                    <span className="border border-[#142D27]/20 px-3 py-2">Matching: {event.matchingStatus}</span>
                  </div>
                  <p className="mt-4 text-sm text-[#18212B]/55">{event._count.roster} roster · {event._count.registrations} registered</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  {event.lifecycleStatus !== "ACTIVE" && (
                    <button type="button" onClick={() => action(event.id, "activate")} disabled={actingEventId !== null} className="flex min-h-12 items-center justify-center gap-2 bg-[#142D27] px-5 text-xs font-bold text-[#FFF9F0] disabled:cursor-wait disabled:opacity-60"><CheckCircle2 size={16} />{actingEventId === event.id ? "Updating…" : "Activate"}</button>
                  )}
                  {event.lifecycleStatus === "ACTIVE" && event.registrationStatus !== "OPEN" && event.registrationStatus !== "CLOSED" && (
                    <button type="button" onClick={() => action(event.id, "open")} disabled={actingEventId !== null} className="flex min-h-12 items-center justify-center gap-2 bg-[#421522] px-5 text-xs font-bold text-[#FFF9F0] disabled:cursor-wait disabled:opacity-60"><Play size={16} />{actingEventId === event.id ? "Updating…" : "Open Registration"}</button>
                  )}
                  {event.lifecycleStatus === "ACTIVE" && event.registrationStatus === "OPEN" && (
                    <button type="button" onClick={() => action(event.id, "close")} disabled={actingEventId !== null} className="flex min-h-12 items-center justify-center gap-2 border border-[#762D39] px-5 text-xs font-bold text-[#762D39] disabled:cursor-wait disabled:opacity-60"><CircleStop size={16} />{actingEventId === event.id ? "Updating…" : "Close Registration"}</button>
                  )}
                  {event.registrationStatus === "CLOSED" && (
                    <span className="flex min-h-12 items-center justify-center gap-2 border border-[#421522]/15 px-5 text-xs font-bold text-[#421522]/60"><LockKeyhole size={16} />Registration Closed</span>
                  )}
                  <Link href={`/admin/events/${event.id}/edit`} className="flex min-h-12 items-center justify-center border border-[#421522]/15 px-5 text-xs font-bold text-[#421522]">Edit Event</Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
