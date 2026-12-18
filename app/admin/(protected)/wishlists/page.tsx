import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ClipboardCheck, Clock3, Percent, Users } from "lucide-react";
import { getActiveEvent } from "@/lib/admin/event";
import { requireAdmin } from "@/lib/admin/authorization";
import { AuthorizationError } from "@/lib/auth/authorization";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export default async function AdminWishlistsPage() {
  await connection();
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthorizationError) redirect("/admin/login");
    throw error;
  }
  const event = await getActiveEvent();
  const approvedParticipants = event
    ? await prisma.registration.count({
        where: { eventId: event.id, status: "APPROVED" },
      })
    : 0;
  const completedWishlists = event
    ? await prisma.wishlist.count({
        where: {
          registration: {
            is: { eventId: event.id, status: "APPROVED" },
          },
        },
      })
    : 0;
  const pendingWishlists = approvedParticipants - completedWishlists;
  const completionPercentage = approvedParticipants
    ? Math.round((completedWishlists / approvedParticipants) * 100)
    : 0;

  const metrics = [
    { label: "Approved participants", value: approvedParticipants, icon: Users },
    { label: "Wishlists completed", value: completedWishlists, icon: ClipboardCheck },
    { label: "Pending wishlists", value: pendingWishlists, icon: Clock3 },
    { label: "Completion", value: `${completionPercentage}%`, icon: Percent },
  ];

  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-20 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <header className="border-b border-[#421522]/12 pb-8">
          <p className="label text-[#762D39]">Participant preferences</p>
          <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">
            Wishlist overview.
          </h1>
          <p className="mt-4 text-sm leading-7 text-[#18212B]/60">
            {event ? `Completion totals for ${event.title}.` : "There is no active event."}
            {" "}Wishlist contents are private and are not displayed here.
          </p>
        </header>

        <section aria-label="Wishlist completion metrics" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <article key={label} className="border border-[#421522]/10 bg-[#FFF9F0] p-6">
              <Icon size={18} className="text-[#A9874F]" aria-hidden="true" />
              <p className="label mt-6 text-[#762D39]">{label}</p>
              <p className="font-editorial mt-2 text-5xl text-[#421522]">{value}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
