import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function PrimaryButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex min-h-14 items-center justify-center gap-3 bg-[#D5B77C] px-7 text-xs font-bold uppercase tracking-[0.12em] text-[#421522] shadow-[0_14px_30px_rgba(33,23,25,.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E2CA98] active:translate-y-0 active:scale-[0.98]">
      {children}<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}

export function SecondaryButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex min-h-14 items-center justify-center gap-3 border border-current px-7 text-xs font-bold uppercase tracking-[0.12em] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D5B77C] hover:text-[#D5B77C] active:translate-y-0 active:scale-[0.98]">
      {children}<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}
