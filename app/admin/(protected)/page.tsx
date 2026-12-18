import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ClipboardCheck, Settings2, Upload, Users } from "lucide-react";
import { requireAdmin } from "@/lib/admin/authorization";
import { AuthorizationError } from "@/lib/auth/authorization";
import { getActiveEvent } from "@/lib/admin/event";
import { prisma } from "@/lib/db/prisma";
import { connection } from "next/server";

export const instant = false;

export default async function AdminDashboardPage() {
  await connection();
  let admin: Awaited<ReturnType<typeof requireAdmin>>;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AuthorizationError) redirect("/admin/login");
    throw error;
  }
  const event = await getActiveEvent();
  const [rosterCount, activeRosterCount, registeredParticipantCount] = event
    ? await Promise.all([
        prisma.rosterMember.count({ where: { eventId: event.id } }),
        prisma.rosterMember.count({ where: { eventId: event.id, isActive: true } }),
        prisma.registration.count({ where: { eventId: event.id } }),
      ])
    : [0, 0, 0];

  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-16 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <header className="flex flex-col gap-6 border-b border-[#421522]/12 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label text-[#762D39]">Administration</p>
            <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">Welcome, {admin.name}.</h1>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {event ? (
              <Link href="/admin/events" className="min-h-12 bg-[#421522] px-5 flex items-center justify-center text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0]">Manage Event</Link>
            ) : (
              <Link href="/admin/events/new" className="min-h-12 bg-[#421522] px-5 flex items-center justify-center text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0]">Create Event</Link>
            )}
            <Link href="/admin/roster" className="min-h-12 border border-[#421522]/20 px-5 flex items-center justify-center text-xs font-bold uppercase tracking-[0.12em] text-[#421522]">Manage Roster</Link>
          </div>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Roster count", value: rosterCount, icon: Users },
            { label: "Active members", value: activeRosterCount, icon: ClipboardCheck },
            { label: "Registered", value: registeredParticipantCount, icon: Settings2 },
          ].map(({ label, value, icon: Icon }) => (
            <article key={label} className="bg-[#FFF9F0] p-6 shadow-[0_12px_35px_rgba(84,27,42,.05)]">
              <Icon size={18} className="text-[#A9874F]" aria-hidden="true" />
              <p className="label mt-6 text-[#762D39]">{label}</p>
              <p className="font-editorial mt-2 text-5xl text-[#421522]">{value}</p>
            </article>
          ))}
          <article className="bg-[#142D27] p-6 text-[#FFF9F0]">
            <CalendarDays size={18} className="text-[#D5B77C]" aria-hidden="true" />
            <p className="label mt-6 text-[#D5B77C]">Event status</p>
            <p className="mt-3 font-editorial text-3xl">{event?.lifecycleStatus ?? "No active event"}</p>
            {event && (
              <p className="mt-3 text-xs text-[#FFF9F0]/70">
                Registration: {event.registrationStatus} · Matching: {event.matchingStatus}
              </p>
            )}
          </article>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
          <article className="border border-[#421522]/10 bg-[#FFF9F0] p-6 sm:p-8">
            <p className="label text-[#762D39]">Active event</p>
            {event ? (
              <>
                <h2 className="font-editorial mt-4 text-4xl text-[#421522]">{event.title}</h2>
                <p className="mt-4 leading-7 text-[#18212B]/55">
                  {event.registrationCloseAt
                    ? `Registration closes: ${event.registrationCloseAt.toLocaleString()}`
                    : "Registration closing date: TBA"}
                </p>
                {event.registrationStatus === "NOT_OPEN" && (
                  <Link href="/admin/events" className="mt-5 inline-flex min-h-12 items-center border border-[#421522]/20 px-5 text-xs font-bold text-[#421522]">Open Registration</Link>
                )}
                {event.registrationStatus === "OPEN" && (
                  <Link href="/admin/events" className="mt-5 inline-flex min-h-12 items-center border border-[#762D39]/30 px-5 text-xs font-bold text-[#762D39]">Close Registration</Link>
                )}
              </>
            ) : (
              <p className="mt-5 text-[#18212B]/55">No active event is configured.</p>
            )}
          </article>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <Link href="/admin/roster" className="flex min-h-24 items-center justify-between border border-[#421522]/12 bg-[#FFF9F0] px-6 text-[#421522]">
              <span><span className="label block text-[#762D39]">Roster</span><span className="font-editorial mt-2 block text-2xl">Manage names</span></span>
              <Users size={22} aria-hidden="true" />
            </Link>
            <Link href="/admin/roster#csv" className="flex min-h-24 items-center justify-between bg-[#762D39] px-6 text-[#FFF9F0]">
              <span><span className="label block text-[#D5B77C]">Import</span><span className="font-editorial mt-2 block text-2xl">Upload CSV</span></span>
              <Upload size={22} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
