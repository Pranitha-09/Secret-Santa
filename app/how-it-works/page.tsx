import { CalendarClock, Gift, LockKeyhole, UserRoundSearch, WandSparkles } from "lucide-react";
import { ChristmasBackground } from "@/components/shared/christmas-background";
import { SectionHeading } from "@/components/shared/section-heading";

const steps = [
  { number:"01", title:"Choose Your Name", copy:"The administrator prepares a fixed class roster for the event. Interested students find and select their own name.", icon:UserRoundSearch },
  { number:"02", title:"Join the Celebration", copy:"Your registration is created and remains in the approval queue until an administrator reviews it.", icon:Gift },
  { number:"03", title:"Wait for Registration Closure", copy:"Registration stays open until the configured closing time. No participant can join after the event closes.", icon:CalendarClock },
  { number:"04", title:"Your Secret Match Is Automatically Created", copy:"Once registration closes, approved participants are included in the private automatic draw.", icon:WandSparkles },
  { number:"05", title:"Reveal Your Person and Prepare a Gift", copy:"Each approved participant privately reveals only her own recipient and prepares a thoughtful surprise.", icon:LockKeyhole },
];

export default function HowItWorksPage() {
  return (
    <section className="relative isolate min-h-[900px] px-5 pb-24 pt-32 sm:px-8">
      <ChristmasBackground variant="cream" atmosphere particles />
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading eyebrow="The experience" title="Five moments before the magic." />
        <div className="mt-16">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article key={step.number} className={`step-reveal grid gap-6 border-t border-[#421522]/12 py-9 sm:grid-cols-[90px_70px_1fr] sm:items-center sm:py-12 ${index === steps.length - 1 ? "border-b" : ""}`} style={{ animationDelay: `${index * 90}ms` }}>
                <span className="font-editorial text-5xl italic text-[#A9874F]">{step.number}</span>
                <span className="grid h-14 w-14 place-items-center rounded-full border border-[#421522]/15 bg-[#FFF9F0] text-[#762D39]"><Icon size={21} strokeWidth={1.4} aria-hidden="true" /></span>
                <div className="grid gap-3 md:grid-cols-[260px_1fr] md:items-start">
                  <h2 className="font-editorial text-[28px] leading-tight text-[#421522]">{step.title}</h2>
                  <p className="max-w-[520px] leading-8 text-[#18212B]/62">{step.copy}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
