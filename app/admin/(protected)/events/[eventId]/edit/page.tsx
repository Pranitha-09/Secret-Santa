import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { AuthorizationError } from "@/lib/auth/authorization";
import { prisma } from "@/lib/db/prisma";
import { EventForm } from "@/components/admin/event-form";

export const instant = false;

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  await connection();
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthorizationError) redirect("/admin/login");
    throw error;
  }
  const { eventId } = await params;
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) redirect("/admin/events");

  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-20 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[900px]">
        <p className="label text-[#762D39]">Event management</p>
        <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">Edit event.</h1>
        <section className="mt-8 border border-[#421522]/10 bg-[#FFF9F0]/70 p-5 sm:p-8">
          <EventForm initial={{ ...event, title: event.title, minimumBudget: event.minimumBudget?.toString() ?? null, maximumBudget: event.maximumBudget?.toString() ?? null }} />
        </section>
      </div>
    </main>
  );
}
