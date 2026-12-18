import { CalendarDays, Gift, Sparkles } from "lucide-react";
import { ChristmasBackground } from "@/components/shared/christmas-background";
import { ChristmasOrnaments } from "@/components/shared/christmas-ornaments";
import { GiftArtwork } from "@/components/shared/gift-artwork";
import { SectionHeading } from "@/components/shared/section-heading";
import { FloatingGift } from "@/components/shared/floating-gift";
import { FestiveButton } from "@/components/shared/festive-button";

export default function Home() {
  return (
    <>
      <section className="enchanted-hero relative isolate min-h-[820px] overflow-hidden text-[#FFF9F0] lg:min-h-[860px]">
        <ChristmasBackground variant="burgundy" atmosphere snow particles />
        <ChristmasOrnaments />
        <div className="mx-auto grid min-h-[820px] max-w-[1320px] items-center gap-2 px-5 pb-10 pt-28 sm:px-8 sm:pb-16 lg:min-h-[860px] lg:grid-cols-[1.05fr_.95fr] lg:pt-24">
          <div className="hero-copy relative z-20 max-w-[700px]">
            <p className="label text-[#D5B77C]">Secret Santa 2026 · The class invitation</p>
            <h1 className="font-editorial mt-7 max-w-[680px] text-balance text-[54px] leading-[.96] tracking-[-0.045em] sm:text-[76px] lg:text-[88px]">
              A season of
              <span className="mt-2 block italic text-[#D5B77C]">thoughtful giving.</span>
            </h1>
            <p className="mt-7 max-w-[520px] text-[16px] leading-8 text-[#FFF9F0]/70 sm:text-lg">
              One name, one meaningful surprise, and a little Christmas magic shared with the class.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <FestiveButton href="/join">Join the Celebration</FestiveButton>
              <FestiveButton href="/how-it-works" secondary>How It Works</FestiveButton>
            </div>
          </div>
          <div className="hero-wonderland relative z-10 mx-auto h-[310px] w-full max-w-[520px] sm:h-[430px] lg:h-[610px]">
            <div className="hero-visual-frame" aria-hidden="true">
              <span className="hero-frame-star hero-frame-star-one">✦</span>
              <span className="hero-frame-star hero-frame-star-two">✧</span>
              <span className="hero-frame-ornament hero-frame-ornament-one" />
              <span className="hero-frame-ornament hero-frame-ornament-two" />
              <span className="hero-frame-caption">A little joy · 2026</span>
            </div>
            <FloatingGift className="absolute bottom-[8%] left-[2%] sm:left-[8%]" />
            <FloatingGift className="absolute right-[6%] top-[16%] scale-75" tone="gold" />
            <div className="hero-gifts absolute bottom-[0] right-[3%]">
              <GiftArtwork compact />
            </div>
          </div>
        </div>
        <div className="gold-line absolute bottom-0 inset-x-0" />
      </section>

      <section className="paper px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[.82fr_1.18fr] lg:items-end">
          <SectionHeading eyebrow="Our Christmas tradition" title="The quiet joy of a thoughtful surprise." />
          <div className="border-l border-[#A9874F]/50 pl-7 sm:pl-10">
            <p className="font-editorial text-[25px] leading-[1.45] text-[#421522]/82 sm:text-[31px]">
              A small circle, a secret name, and the pleasure of choosing something meaningful for someone you know.
            </p>
            <p className="mt-5 max-w-[540px] leading-8 text-[#18212B]/65">
              Join the class celebration, wait for the thoughtful match, and add your own bit of Christmas wonder to someone&apos;s season.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#142D27] px-5 py-24 text-[#FFF9F0] sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1180px]">
          <SectionHeading eyebrow="Three moments" title="From a name to a beautiful reveal." inverted />
          <div className="mt-14 grid border-y border-[#D5B77C]/20 md:grid-cols-3">
            {[
              ["01", "Choose", "Select your name from the class roster."],
              ["02", "Belong", "Wait for approval and the automatic match."],
              ["03", "Surprise", "Reveal your person and prepare a gift."],
            ].map(([number, title, copy], index) => (
              <article key={number} className={`py-9 md:px-8 md:py-12 ${index ? "border-t border-[#D5B77C]/20 md:border-l md:border-t-0" : ""}`}>
                <span className="font-editorial text-5xl italic text-[#D5B77C]">{number}</span>
                <h3 className="font-editorial mt-12 text-3xl">{title}</h3>
                <p className="mt-4 max-w-[280px] leading-7 text-[#FFF9F0]/58">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FFF9F0] px-5 py-24 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[.7fr_1.3fr] lg:items-center">
          <div className="relative min-h-[300px] overflow-hidden bg-[#421522] p-8 text-[#FFF9F0]">
            <Sparkles className="text-[#D5B77C]" aria-hidden="true" />
            <Gift className="absolute bottom-[-20px] right-[-10px] h-52 w-52 text-[#D5B77C]/12" strokeWidth={.7} aria-hidden="true" />
            <p className="font-editorial mt-28 text-4xl leading-tight">Wrapped with<br /><em>good intention.</em></p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            {[["A personal match", "A Secret Santa match created only for approved participants."], ["A private reveal", "Discover your recipient in a private, participant-only experience."], ["A flexible budget", "Gift guidelines will be shared when the event details are confirmed."], ["A shared tradition", "One thoughtful exchange that brings the class together."]].map(([title, copy]) => (
              <article key={title} className="border-t border-[#421522]/15 pt-5">
                <h3 className="font-editorial text-2xl text-[#421522]">{title}</h3>
                <p className="mt-3 leading-7 text-[#18212B]/62">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate px-5 py-24 text-center text-[#FFF9F0] sm:px-8 sm:py-28">
        <ChristmasBackground variant="burgundy" />
        <div className="mx-auto max-w-[850px]">
          <CalendarDays className="mx-auto text-[#D5B77C]" aria-hidden="true" />
          <p className="label mt-7 text-[#D5B77C]">The invitation</p>
          <h2 className="font-editorial text-balance mx-auto mt-5 text-[48px] leading-[1.02] tracking-[-0.035em] sm:text-[68px]">Ready to make someone&apos;s Christmas?</h2>
          <p className="mt-6 text-lg text-[#FFF9F0]/65">Your perfect little Christmas surprise starts here.</p>
          <div className="mt-9">
            <FestiveButton href="/join">Join the Celebration</FestiveButton>
          </div>
        </div>
      </section>
    </>
  );
}
