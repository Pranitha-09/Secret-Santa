"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Download, Edit3, Search, Trash2, Upload } from "lucide-react";
import Link from "next/link";

type Member = {
  id: string;
  fullName: string;
  rollNumber: string | null;
  isActive: boolean;
  createdAt: string;
  registration: null | { id: string; status: string };
};

type PreviewRow = {
  row: number;
  name: string;
  valid: boolean;
  reason: string;
};

export default function RosterPage() {
  const [event, setEvent] = useState<{ id: string; title: string } | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<PreviewRow[]>([]);
  const [previewEventId, setPreviewEventId] = useState("");
  const [importing, setImporting] = useState(false);
  const [adding, setAdding] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [savingMemberId, setSavingMemberId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);
  const addingRef = useRef(false);

  async function loadRoster(searchValue = "") {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/roster${searchValue ? `?search=${encodeURIComponent(searchValue)}` : ""}`);
      const payload = await response.json();
      if (response.ok) {
        setEvent(payload.data.event);
        setMembers(payload.data.members);
      } else {
        setError(payload.error?.message ?? "Could not load the roster.");
      }
    } catch {
      setError("Could not load the roster. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/roster")
      .then(async (response) => {
        const payload = await response.json();
        if (cancelled) return;
        if (response.ok) {
          setEvent(payload.data.event);
          setMembers(payload.data.members);
        } else {
          setError(payload.error?.message ?? "Could not load the roster.");
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not load the roster.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function addMember(eventSubmit: React.FormEvent) {
    eventSubmit.preventDefault();
    if (addingRef.current) return;
    setMessage("");
    setError("");
    if (!event) {
      setError("Create an event before adding roster names.");
      return;
    }
    addingRef.current = true;
    setAdding(true);
    try {
      const response = await fetch("/api/admin/roster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id, name }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Could not add the name.");
        return;
      }
      setName("");
      setMessage("Name added to the roster.");
      await loadRoster(search);
    } catch {
      setError("Could not add the name. Check your connection and try again.");
    } finally {
      addingRef.current = false;
      setAdding(false);
    }
  }

  async function editMember(member: Member) {
    const nextName = window.prompt("Edit student name", member.fullName);
    if (!nextName || nextName.trim() === member.fullName) return;
    setError("");
    setMessage("");
    setSavingMemberId(member.id);
    try {
      const response = await fetch(`/api/admin/roster/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nextName }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Could not edit the name.");
        return;
      }
      setMessage("Name updated.");
      await loadRoster(search);
    } catch {
      setError("Could not edit the name. Check your connection and try again.");
    } finally {
      setSavingMemberId(null);
    }
  }

  async function deleteMember(member: Member) {
    if (!event) {
      setError("The active event could not be determined.");
      return;
    }
    setError("");
    setMessage("");
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/roster/${member.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setDeleteTarget(null);
        setError(payload.error?.message ?? "Could not remove the member.");
        return;
      }
      setDeleteTarget(null);
      setMembers((current) => current.filter((item) => item.id !== member.id));
      setMessage(`${member.fullName} was removed from the roster.`);
      await loadRoster(search);
    } catch {
      setError("Could not remove the member. Check your connection and try again.");
    } finally {
      setDeleting(false);
    }
  }

  async function previewCsv(file: File | undefined) {
    if (!file) return;
    setError("");
    setMessage("");
    setPreviewing(true);
    setPreview([]);
    const form = new FormData();
    form.set("file", file);
    try {
      const response = await fetch("/api/admin/roster/csv", { method: "POST", body: form });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Could not preview the CSV.");
        return;
      }
      setPreview(payload.data.preview);
      setPreviewEventId(payload.data.eventId);
    } catch {
      setError("Could not preview the CSV. Check your connection and try again.");
    } finally {
      setPreviewing(false);
    }
  }

  async function importPreview() {
    if (!previewEventId) return;
    const names = preview.filter((row) => row.valid).map((row) => row.name);
    if (!names.length) {
      setError("There are no valid names to import.");
      return;
    }
    setImporting(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/roster/csv/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: previewEventId, names }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Could not import the CSV.");
        return;
      }
      setPreview([]);
      setMessage(`Imported ${payload.data.importedCount} names. Skipped ${payload.data.skippedDuplicates} duplicates and ${payload.data.skippedInvalid} invalid rows.`);
      await loadRoster(search);
    } catch {
      setError("Could not import the CSV. Check your connection and try again.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-20 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <header>
          <p className="label text-[#762D39]">Class roster</p>
          <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">Manage participants.</h1>
        </header>

        {message && <p role="status" className="mt-6 border-l-2 border-[#142D27] bg-[#FFF9F0] px-5 py-4 text-sm text-[#142D27]">{message}</p>}
        {error && <p role="alert" className="mt-6 border-l-2 border-[#762D39] bg-[#FFF9F0] px-5 py-4 text-sm text-[#762D39]">{error}</p>}

        <section className="mt-8 grid gap-5 lg:grid-cols-[.72fr_1.28fr]">
          <aside className="border border-[#421522]/10 bg-[#FFF9F0] p-5 sm:p-7">
            <h2 className="font-editorial text-3xl text-[#421522]">Add a name</h2>
            <form onSubmit={addMember} className="mt-6">
              <label htmlFor="student-name" className="label text-[#421522]/70">Student name</label>
              <input id="student-name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} placeholder="Enter a student name" className="mt-3 h-14 w-full border border-[#421522]/15 px-4 outline-none focus:border-[#A9874F]" />
              <button type="submit" disabled={!event || !name.trim() || adding} className="mt-4 min-h-14 w-full bg-[#421522] text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:opacity-40">{adding ? "Adding…" : "Add to Roster"}</button>
            </form>
          </aside>

          <div className="border border-[#421522]/10 bg-[#FFF9F0] p-5 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-editorial text-3xl text-[#421522]">Roster</h2>
              <span className="text-sm text-[#18212B]/55">{members.length} result{members.length === 1 ? "" : "s"}</span>
            </div>
            <div className="relative mt-5">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A9874F]" />
              <input type="search" enterKeyHint="search" value={search} onChange={(event) => { setSearch(event.target.value); loadRoster(event.target.value); }} placeholder="Search student names" className="h-14 w-full border border-[#421522]/15 pl-12 pr-4 outline-none focus:border-[#A9874F]" />
            </div>
            <div className="mt-5 divide-y divide-[#421522]/10 border-t border-[#421522]/10">
              {loading ? (
                <p className="py-10 text-center text-sm text-[#18212B]/50">Loading roster…</p>
              ) : members.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#18212B]/50">No roster members found.</p>
              ) : members.map((member) => (
                <article key={member.id} className="grid gap-4 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <p className="font-editorial text-xl text-[#421522]">{member.fullName}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <span className={`border px-2 py-1 ${member.isActive ? "border-[#142D27]/20 text-[#142D27]" : "border-[#762D39]/20 text-[#762D39]"}`}>{member.isActive ? "Active" : "Inactive"}</span>
                      {member.registration && <span className="border border-[#A9874F]/30 px-2 py-1 text-[#762D39]">{member.registration.status}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => editMember(member)} disabled={!member.isActive || Boolean(member.registration) || savingMemberId !== null} aria-label={`Edit ${member.fullName}`} className="grid h-12 w-12 place-items-center border border-[#421522]/15 text-[#421522] disabled:opacity-35"><Edit3 size={17} /></button>
                    <button type="button" onClick={() => setDeleteTarget(member)} disabled={!member.isActive} aria-label={`Remove ${member.fullName} from roster`} className="grid h-12 w-12 place-items-center border border-[#762D39]/20 text-[#762D39] disabled:opacity-35"><Trash2 size={17} /></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="csv" className="mt-5 border border-[#421522]/10 bg-[#FFF9F0] p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="label text-[#762D39]">CSV bulk upload</p>
              <h2 className="font-editorial mt-3 text-3xl text-[#421522]">Preview before import.</h2>
            </div>
            <Link href="/api/admin/roster/csv" className="flex min-h-12 items-center justify-center gap-2 border border-[#421522]/15 px-4 text-xs font-bold text-[#421522]"><Download size={16} />Template</Link>
          </div>
          <label className="mt-6 flex min-h-32 cursor-pointer flex-col items-center justify-center border border-dashed border-[#A9874F]/50 bg-[#F4EADF]/50 px-5 text-center">
            <Upload size={22} className="text-[#A9874F]" />
            <span className="mt-3 text-sm font-bold text-[#421522]">Choose a .csv file</span>
            <input type="file" accept=".csv,text/csv" disabled={previewing || importing} onChange={(event) => previewCsv(event.target.files?.[0])} className="sr-only" />
          </label>
          {previewing && <p role="status" className="mt-4 text-sm text-[#18212B]/55">Checking the CSV…</p>}
          {preview.length > 0 && (
            <div className="mt-6">
              <div className="max-h-72 overflow-y-auto border-t border-[#421522]/10">
                {preview.map((row) => (
                  <div key={`${row.row}-${row.name}`} className="grid grid-cols-[40px_1fr] gap-3 border-b border-[#421522]/10 py-3 text-sm">
                    <span className={row.valid ? "text-[#142D27]" : "text-[#762D39]"}>{row.valid ? <Check size={17} /> : "!"}</span>
                    <div><p className="font-bold text-[#421522]">{row.name || "(empty)"}</p>{row.reason && <p className="mt-1 text-xs text-[#762D39]">{row.reason}</p>}</div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={importPreview} disabled={importing} className="mt-5 min-h-14 w-full bg-[#421522] text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:opacity-50 sm:w-auto sm:px-8">{importing ? "Importing…" : "Confirm Import"}</button>
            </div>
          )}
        </section>
      </div>
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-roster-title"
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#18212B]/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (!deleting && event.target === event.currentTarget) setDeleteTarget(null);
          }}
        >
          <section className="w-full border-t border-[#D5B77C]/30 bg-[#FFF9F0] p-6 shadow-2xl sm:max-w-[470px] sm:border sm:p-8">
            <p className="label text-[#762D39]">Remove roster member</p>
            <h2 id="delete-roster-title" className="font-editorial mt-3 text-3xl text-[#421522]">
              Remove {deleteTarget.fullName}?
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#18212B]/65">
              Roll number: {deleteTarget.rollNumber || "Not available"}
            </p>
            <p className="mt-2 text-sm leading-7 text-[#18212B]/55">
              This removes the member from the current event roster. Members with registration or assignment history cannot be permanently deleted.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="min-h-14 border border-[#421522]/20 px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#421522]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteMember(deleteTarget)}
                disabled={deleting}
                className="min-h-14 bg-[#762D39] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:opacity-50"
              >
                {deleting ? "Removing…" : "Remove Name"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
