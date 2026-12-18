import { CalendarDays, CircleDollarSign, Gift, Megaphone, ShieldCheck } from "lucide-react";
import { ChristmasBackground } from "@/components/shared/christmas-background";
import { SectionHeading } from "@/components/shared/section-heading";

export default function EventPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden px-5 pb-20 pt-32 text-[#FFF9F0] sm:px-8 sm:pb-24">
        <ChristmasBackground variant="burgundy" atmosphere snow particles />
        <div className="mx-auto max-w-[1180px]">
          <p className="label text-[#D5B77C]">The class celebration</p>
          <h1 className="font-editorial mt-5 max-w-[880px] text-balance text-[58px] leading-[.98] tracking-[-0.045em] sm:text-[78px]">Christmas, thoughtfully exchanged.</h1>
          <p className="mt-7 max-w-[620px] text-lg leading-8 text-[#FFF9F0]/68">A private class tradition shaped by curiosity, kindness and the simple joy of giving well.</p>
        </div>
      </section>

      <section className="paper px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1180px]">
          <SectionHeading eyebrow="Event details" title="Everything you need to know." />
          <div className="mt-12 grid gap-px bg-[#421522]/10 border border-[#421522]/10 md:grid-cols-2">
            {[
              {icon:CalendarDays,title:"Event Date",copy:"TBA"},
              {icon:CalendarDays,title:"Registration Opens",copy:"TBA"},
              {icon:CalendarDays,title:"Registration Closes",copy:"TBA"},
              {icon:CircleDollarSign,title:"Gift Budget",copy:"Flexible · details TBA"},
            ].map(({icon:Icon,title,copy}) => (
              <article key={title} className="bg-[#FFF9F0] p-7 sm:p-9">
                <Icon size={20} strokeWidth={1.4} className="text-[#A9874F]" aria-hidden="true" />
                <p className="label mt-6 text-[#762D39]">{title}</p>
                <p className="font-editorial mt-3 text-3xl text-[#421522]">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#142D27] px-5 py-20 text-[#FFF9F0] sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-2">
          <div>
            <Gift className="text-[#D5B77C]" aria-hidden="true" />
            <h2 className="font-editorial mt-6 text-5xl">Gift exchange guidelines</h2>
            <ul className="mt-8 space-y-5 leading-7 text-[#FFF9F0]/65">
              <li>Keep your recipient assignment private.</li>
              <li>Choose something thoughtful within the confirmed budget.</li>
              <li>Use any confirmed wishlist as guidance, not a requirement.</li>
              <li>Keep the giving spirit kind, inclusive and respectful.</li>
            </ul>
          </div>
          <div className="border-l border-[#D5B77C]/25 pl-7 sm:pl-10">
            <Megaphone className="text-[#D5B77C]" aria-hidden="true" />
            <h2 className="font-editorial mt-6 text-5xl">Announcements</h2>
            <p className="mt-8 leading-8 text-[#FFF9F0]/65">The event schedule, exact budget and celebration details will be announced by the administrator after they are confirmed.</p>
            <p className="mt-5 flex items-start gap-3 text-sm text-[#D5B77C]"><ShieldCheck size={18} className="mt-.5 shrink-0" />Assignments remain private and cannot be regenerated.</p>
          </div>
        </div>
      </section>
    </>
  );
}
