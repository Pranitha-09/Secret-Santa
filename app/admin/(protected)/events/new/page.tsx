import { EventForm } from "@/components/admin/event-form";

export const instant = false;

export default function NewEventPage() {
  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-20 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[900px]">
        <header>
          <p className="label text-[#762D39]">Event management</p>
          <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[62px]">Create event.</h1>
          <p className="mt-5 max-w-[620px] leading-7 text-[#18212B]/60">Activation keeps registration closed until an administrator explicitly opens it.</p>
        </header>
        <section className="mt-8 border border-[#421522]/10 bg-[#FFF9F0]/70 p-5 sm:p-8">
          <EventForm />
        </section>
      </div>
    </main>
  );
}
