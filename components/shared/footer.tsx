"use client";

import Link from "next/link";
import { Gift } from "lucide-react";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="bg-[#073B20] px-5 text-[#FFF9F0] sm:px-8">
      <div className="mx-auto max-w-[1320px] py-12">
        <div className="flex flex-col gap-9 border-b border-[#FFF9F0]/10 pb-9 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href="/" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-[#D5B77C]/40"><Gift size={17} aria-hidden="true" /></span>
              <span><span className="font-editorial block text-xl leading-none">Secret Santa</span><span className="mt-1 block text-[8px] font-bold tracking-[0.34em] text-[#D5B77C]">2026 · CLASS EDITION</span></span>
            </Link>
            <p className="mt-5 text-sm text-[#FFF9F0]/55">One name. One surprise. One unforgettable Christmas.</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#FFF9F0]/65">
            <Link href="/how-it-works" className="hover:text-[#D5B77C]">How It Works</Link>
            <Link href="/event" className="hover:text-[#D5B77C]">The Event</Link>
            <Link href="/join" className="hover:text-[#D5B77C]">Join</Link>
            <Link href="/login" className="hover:text-[#D5B77C]">Login</Link>
          </nav>
        </div>
        <p className="pt-6 text-[10px] tracking-[0.14em] text-[#FFF9F0]/38">© 2026 SECRET SANTA · ALL RIGHTS RESERVED</p>
      </div>
    </footer>
  );
}

