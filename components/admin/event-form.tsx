"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type EventData = {
  id?: string;
  title: string;
  edition?: string | null;
  description?: string | null;
  budgetType: "FLEXIBLE" | "FIXED";
  minimumBudget?: number | string | null;
  maximumBudget?: number | string | null;
  eventDate?: string | Date | null;
  registrationOpenAt?: string | Date | null;
  registrationCloseAt?: string | Date | null;
  lifecycleStatus: "DRAFT" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
};

function dateValue(value: string | Date | null | undefined) {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export function EventForm({ initial }: { initial?: EventData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const submitting = useRef(false);
  const [lifecycleStatus, setLifecycleStatus] = useState<EventData["lifecycleStatus"]>(
    initial?.lifecycleStatus ?? "ACTIVE",
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      if (
        lifecycleStatus === "ACTIVE" &&
        !window.confirm("Activate this event? Registration will remain closed.")
      ) return;
      const form = new FormData(event.currentTarget);
      const toIso = (key: string) => {
        const value = String(form.get(key) ?? "");
        return value ? new Date(value).toISOString() : "";
      };
      const body = {
        name: String(form.get("name") ?? ""),
        edition: String(form.get("edition") ?? ""),
        description: String(form.get("description") ?? ""),
        budgetType: String(form.get("budgetType") ?? "FLEXIBLE"),
        minimumBudget: form.get("minimumBudget") ? Number(form.get("minimumBudget")) : undefined,
        maximumBudget: form.get("maximumBudget") ? Number(form.get("maximumBudget")) : undefined,
        eventDate: toIso("eventDate"),
        registrationOpenAt: toIso("registrationOpenAt"),
        registrationCloseAt: toIso("registrationCloseAt"),
        lifecycleStatus,
      };
      const response = await fetch(
        initial?.id ? `/api/admin/events/${initial.id}` : "/api/admin/events",
        {
          method: initial?.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Could not save the event.");
        return;
      }
      setMessage(initial?.id ? "Event updated." : "Event created.");
      router.push("/admin/events");
    } catch {
      setError("Could not save the event. Check your connection and try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {error && <p role="alert" className="border-l-2 border-[#762D39] bg-[#FFF9F0] px-5 py-4 text-sm text-[#762D39]">{error}</p>}
      {message && <p role="status" className="border-l-2 border-[#142D27] bg-[#FFF9F0] px-5 py-4 text-sm text-[#142D27]">{message}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label text-[#421522]/75">Event name</label>
          <input id="name" name="name" required defaultValue={initial?.title ?? "Secret Santa 2026"} maxLength={120} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-4 outline-none focus:border-[#A9874F]" />
        </div>
        <div>
          <label htmlFor="edition" className="label text-[#421522]/75">Event edition</label>
          <input id="edition" name="edition" defaultValue={initial?.edition ?? "Class Edition"} maxLength={100} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-4 outline-none focus:border-[#A9874F]" />
        </div>
      </div>
      <div>
        <label htmlFor="description" className="label text-[#421522]/75">Description</label>
        <textarea id="description" name="description" defaultValue={initial?.description ?? ""} maxLength={2000} rows={4} className="mt-3 w-full resize-y border border-[#421522]/15 bg-[#FFF9F0] px-4 py-3 outline-none focus:border-[#A9874F]" />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="budgetType" className="label text-[#421522]/75">Budget type</label>
          <select id="budgetType" name="budgetType" defaultValue={initial?.budgetType ?? "FLEXIBLE"} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-3 outline-none focus:border-[#A9874F]">
            <option value="FLEXIBLE">Flexible</option>
            <option value="FIXED">Fixed</option>
          </select>
        </div>
        <div>
          <label htmlFor="minimumBudget" className="label text-[#421522]/75">Minimum budget</label>
          <input id="minimumBudget" name="minimumBudget" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={initial?.minimumBudget ?? ""} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-4 outline-none focus:border-[#A9874F]" />
        </div>
        <div>
          <label htmlFor="maximumBudget" className="label text-[#421522]/75">Maximum budget</label>
          <input id="maximumBudget" name="maximumBudget" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={initial?.maximumBudget ?? ""} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-4 outline-none focus:border-[#A9874F]" />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="eventDate" className="label text-[#421522]/75">Event date</label>
          <input id="eventDate" name="eventDate" type="datetime-local" defaultValue={dateValue(initial?.eventDate)} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-3 outline-none focus:border-[#A9874F]" />
        </div>
        <div>
          <label htmlFor="registrationOpenAt" className="label text-[#421522]/75">Registration opens</label>
          <input id="registrationOpenAt" name="registrationOpenAt" type="datetime-local" defaultValue={dateValue(initial?.registrationOpenAt)} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-3 outline-none focus:border-[#A9874F]" />
        </div>
        <div>
          <label htmlFor="registrationCloseAt" className="label text-[#421522]/75">Registration closes</label>
          <input id="registrationCloseAt" name="registrationCloseAt" type="datetime-local" defaultValue={dateValue(initial?.registrationCloseAt)} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-3 outline-none focus:border-[#A9874F]" />
        </div>
      </div>
      <div>
        <label htmlFor="lifecycleStatus" className="label text-[#421522]/75">Event status</label>
        <select id="lifecycleStatus" value={lifecycleStatus} onChange={(change) => setLifecycleStatus(change.target.value as EventData["lifecycleStatus"])} className="mt-3 h-14 w-full border border-[#421522]/15 bg-[#FFF9F0] px-3 outline-none focus:border-[#A9874F]">
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>
      <button type="submit" disabled={loading} className="min-h-14 w-full bg-[#421522] px-8 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:opacity-50 sm:w-auto">
        {loading ? "Saving…" : initial?.id ? "Save Event" : "Create Event"}
      </button>
    </form>
  );
}
