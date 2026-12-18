import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ClipboardCheck, Gift, KeyRound, LockKeyhole } from "lucide-react";
import { ChristmasBackground } from "@/components/shared/christmas-background";
import {
  requireStudent,
  StudentAuthorizationError,
} from "@/lib/student/authorization";

export const instant = false;

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function DashboardPage() {
  let account;
  try {
    account = await requireStudent();
  } catch (error) {
    if (error instanceof StudentAuthorizationError) redirect("/login");
    throw error;
  }

  const registrationStatus = account.registration.status;
  const matchingStatus = account.event.matchingStatus;
  const lifecycleStatus = account.event.lifecycleStatus;
  const title = account.event.title;
  const edition = account.event.edition;

  return (
    <section className="relative isolate min-h-[860px] px-5 pb-20 pt-32 sm:px-8">
      <ChristmasBackground variant="cream" atmosphere particles />
      <div className="relative z-10 mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-6 border-b border-[#421522]/12 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label text-[#762D39]">Participant dashboard</p>
            <h1 className="font-editorial mt-4 max-w-[760px] break-words text-balance text-[42px] leading-[1.02] text-[#421522] sm:text-[64px]">
              Welcome, {account.rosterMember.fullName}.
            </h1>
          </div>
          <Link href="/reveal" className="inline-flex min-h-12 items-center justify-center border border-[#421522] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#421522]">View Reveal</Link>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
          <article className="bg-[#421522] p-7 text-[#FFF9F0] sm:p-9">
            <CalendarDays className="text-[#D5B77C]" aria-hidden="true" />
            <p className="label mt-8 text-[#D5B77C]">Event status</p>
            <h2 className="font-editorial mt-3 text-4xl">{title}</h2>
            <p className="mt-3 text-sm text-[#FFF9F0]/65">{edition || "Class Edition"} · {formatStatus(lifecycleStatus)}</p>
          </article>
          <article className="border border-[#421522]/12 bg-[#FFF9F0] p-7 sm:p-9">
            <ClipboardCheck className="text-[#A9874F]" aria-hidden="true" />
            <p className="label mt-8 text-[#762D39]">Registration status</p>
            <h2 className="font-editorial mt-3 text-4xl text-[#421522]">
              {formatStatus(registrationStatus)}
            </h2>
            <p className="mt-3 text-sm text-[#18212B]/55">
              Roll number: {account.rosterMember.rollNumber ?? "Not available"}
            </p>
            <p className="mt-2 leading-7 text-[#18212B]/55">
              Matching: {matchingStatus === "GENERATED" ? "Ready" : "Not generated"}
            </p>
          </article>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article className="border-t border-[#421522]/15 py-7">
            <Gift className="text-[#A9874F]" aria-hidden="true" />
            <h2 className="font-editorial mt-5 text-3xl text-[#421522]">Your wishlist</h2>
            <p className="mt-3 leading-7 text-[#18212B]/55">Share a few gift ideas and preferences with your assigned Secret Santa.</p>
            <Link href="/wishlist" className="mt-5 inline-flex min-h-12 items-center border border-[#421522]/25 px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#421522] transition hover:border-[#A9874F] hover:text-[#762D39]">
              Create or edit wishlist
            </Link>
          </article>
          <article className="border-t border-[#421522]/15 py-7">
            <LockKeyhole className="text-[#A9874F]" aria-hidden="true" />
            <h2 className="font-editorial mt-5 text-3xl text-[#421522]">Your Secret Santa</h2>
            <p className="mt-3 leading-7 text-[#18212B]/55">
              {matchingStatus === "GENERATED"
                ? "Your private recipient reveal is ready."
                : registrationStatus === "APPROVED"
                  ? "Matching will become available when the event draw is generated."
                  : "Your registration must be approved before you can take part in the draw."}
            </p>
            <Link
              href="/reveal"
              className="mt-5 inline-flex min-h-12 items-center border border-[#421522]/25 px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#421522] transition hover:border-[#A9874F] hover:text-[#762D39]"
            >
              Open private reveal
            </Link>
          </article>
          <article className="border-t border-[#421522]/15 py-7">
            <KeyRound className="text-[#A9874F]" aria-hidden="true" />
            <h2 className="font-editorial mt-5 text-3xl text-[#421522]">Account security</h2>
            <p className="mt-3 leading-7 text-[#18212B]/65">
              Keep your account protected by choosing a strong, private password.
            </p>
            <Link
              href="/change-password"
              className="mt-5 inline-flex min-h-12 items-center border border-[#421522]/25 px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#421522] transition hover:border-[#D5B77C] hover:text-[#762D39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D5B77C]"
            >
              Change password
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
