import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Gift,
  LockKeyhole,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SnowGlobe } from "@/components/christmas/snow-globe";
import { ScrollReveal } from "@/components/christmas/scroll-reveal";

const steps = [
  {
    number: "01",
    title: "Join the celebration",
    description: "Find your name on the class roster and register to take part.",
    icon: Gift,
  },
  {
    number: "02",
    title: "Wait for approval",
    description: "Your registration is reviewed before the event draw begins.",
    icon: UserRoundCheck,
  },
  {
    number: "03",
    title: "Receive your match",
    description: "When registration closes, the Secret Santa draw is created automatically.",
    icon: Sparkles,
  },
  {
    number: "04",
    title: "Prepare a surprise",
    description: "Explore your recipient's wishlist and choose something thoughtful.",
    icon: LockKeyhole,
  },
  {
    number: "05",
    title: "Reveal and celebrate",
    description: "Open your private reveal and share a little seasonal joy.",
    icon: CalendarDays,
  },
];

export default function Home() {
  return (
    <>
      <section className="santa-hero relative isolate overflow-hidden text-[#F8F1E7]">
        <div className="hero-ambient hero-ambient-one" aria-hidden="true" />
        <div className="hero-ambient hero-ambient-two" aria-hidden="true" />
        <div className="hero-snow" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => (
            <span
              key={index}
              style={{
                "--snow-index": index,
                "--snow-left": `${(index * 47 + 7) % 100}%`,
                "--snow-duration": `${14 + (index % 7) * 2}s`,
                "--snow-delay": `${-((index * 3) % 19)}s`,
              } as CSSProperties}
            />
          ))}
        </div>
        <div className="santa-hero-inner relative z-10 mx-auto grid max-w-[1360px] items-center gap-2 px-5 pb-12 pt-28 sm:px-8 sm:pb-16 lg:min-h-[850px] lg:grid-cols-[.94fr_1.06fr] lg:gap-0 lg:pb-10 lg:pt-24">
          <div className="hero-copy relative z-20 max-w-[620px]">
            <p className="hero-overline">
              <span className="hero-overline-rule" />
              Class Edition <span>·</span> Winter 2026
            </p>
            <h1 className="hero-title">
              A little magic,
              <span>made for giving.</span>
            </h1>
            <p className="hero-intro">
              A name to keep, a gift chosen with care, and a Christmas tradition
              made a little more special.
            </p>
            <div className="hero-actions">
              <Link className="hero-primary-link" href="/join">
                Enter the celebration
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link className="hero-secondary-link" href="/login">
                Participant login
              </Link>
            </div>
            <a className="hero-scroll-link" href="#the-tradition">
              <span className="hero-scroll-icon">
                <ArrowDown size={14} aria-hidden="true" />
              </span>
              Discover the tradition
            </a>
          </div>
          <div className="hero-globe-column relative z-10 mx-auto w-full max-w-[690px]">
            <div className="globe-halo" aria-hidden="true" />
            <p className="globe-edition-label" aria-hidden="true">
              A keepsake of the season
            </p>
            <SnowGlobe />
          </div>
        </div>
        <div className="hero-bottom-rule" aria-hidden="true" />
      </section>

      <section id="the-tradition" className="tradition-section scroll-mt-12">
        <ScrollReveal className="tradition-content mx-auto grid max-w-[1240px] gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[.78fr_1.22fr] lg:items-end lg:gap-20">
          <div>
            <p className="section-eyebrow">
              <span>01</span> A class tradition
            </p>
            <h2 className="tradition-title">
              The loveliest gifts are the ones that feel <em>personal.</em>
            </h2>
          </div>
          <div className="tradition-copy">
            <p className="tradition-lead">
              Secret Santa turns one familiar circle into a little season of
              surprises.
            </p>
            <p>
              Choose your name from the class roster, share a few ideas on your
              wishlist, and wait for your private match. Then find something
              that says, “I thought of you.”
            </p>
            <Link className="editorial-link" href="/event">
              Learn about the event
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>
      </section>

      <section className="journey-section">
        <div className="journey-inner mx-auto max-w-[1240px] px-5 py-24 sm:px-8 sm:py-32">
          <ScrollReveal className="journey-heading max-w-[720px]">
            <p className="section-eyebrow section-eyebrow-light">
              <span>02</span> The little details
            </p>
            <h2 className="journey-title">
              Five steps to a <em>thoughtful surprise.</em>
            </h2>
            <p className="journey-intro">
              A simple, private way for our class to make the season brighter.
            </p>
          </ScrollReveal>
          <div className="journey-grid mt-14">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <ScrollReveal
                  key={step.number}
                  className={`journey-card journey-card-${index + 1}`}
                >
                  <article>
                    <div className="journey-card-top">
                      <span className="journey-number">{step.number}</span>
                      <Icon size={20} strokeWidth={1.4} aria-hidden="true" />
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="evergreen-section relative isolate overflow-hidden">
        <div className="evergreen-lights" aria-hidden="true">
          {Array.from({ length: 9 }, (_, index) => (
            <span key={index} style={{ "--light-index": index } as React.CSSProperties} />
          ))}
        </div>
        <ScrollReveal className="evergreen-content relative z-10 mx-auto grid max-w-[1240px] gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_.8fr] lg:items-center lg:gap-20">
          <div>
            <p className="section-eyebrow section-eyebrow-light">
              <span>03</span> Made to be shared
            </p>
            <h2 className="evergreen-title">
              One small surprise.
              <em>A little more wonder.</em>
            </h2>
          </div>
          <div className="evergreen-note">
            <Sparkles size={20} strokeWidth={1.3} aria-hidden="true" />
            <p>
              The magic is in the thought behind it: a favourite colour, a
              well-loved hobby, or a note that makes someone smile.
            </p>
            <Link href="/how-it-works">
              See how it works <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>
      </section>

      <section className="invitation-section relative isolate overflow-hidden text-center">
        <div className="invitation-glow" aria-hidden="true" />
        <ScrollReveal className="invitation-content relative z-10 mx-auto max-w-[820px] px-5 py-24 sm:px-8 sm:py-32">
          <p className="section-eyebrow section-eyebrow-light justify-center">
            <span>04</span> The invitation
          </p>
          <h2>
            Make a little room
            <em>for Christmas magic.</em>
          </h2>
          <p>
            Find your name, join the class celebration, and make someone&apos;s
            season feel special.
          </p>
          <Link className="invitation-button" href="/join">
            Join Secret Santa
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="invitation-login" href="/login">
            Already registered? Sign in
          </Link>
        </ScrollReveal>
      </section>
    </>
  );
}
