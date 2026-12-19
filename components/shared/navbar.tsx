"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Gift, LogOut, Menu, X } from "lucide-react";

const links = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "The Event", href: "/event" },
  { label: "Participant Login", href: "/login" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const isDark = pathname === "/" || pathname === "/reveal";
  const isLandingPage = pathname === "/";
  const isStudentArea = ["/dashboard", "/wishlist", "/reveal", "/change-password"].includes(pathname);
  const visibleLinks = isStudentArea
    ? [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Wishlist", href: "/wishlist" },
        { label: "Reveal", href: "/reveal" },
        { label: "Change password", href: "/change-password" },
      ]
    : links;
  if (pathname.startsWith("/admin")) return null;

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/student/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout could not be completed. Please try again.");
      setOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Logout could not be completed. Please try again.",
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className={`absolute inset-x-0 top-0 z-50 ${isDark ? "text-[#FFF9F0]" : "text-[#421522]"}`}>
      <nav aria-label="Primary navigation" className="mx-auto flex h-[88px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Secret Santa 2026, home" className="flex items-center gap-3">
          <span className={`grid h-10 w-10 place-items-center rounded-full border ${isDark ? "border-[#D8BD88]/45" : "border-[#421522]/20"}`}>
            <Gift size={17} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <span>
            <span className="font-editorial block text-[18px] leading-none">Secret Santa</span>
            <span className={`mt-1 block text-[8px] font-bold tracking-[0.34em] ${isDark ? "text-[#D5B77C]" : "text-[#762D39]"}`}>2026 · CLASS EDITION</span>
          </span>
        </Link>
        <div className="hidden items-center gap-7 lg:flex">
          {visibleLinks.map((link) => (
            <Link key={link.href} href={link.href} className={`relative py-3 text-[11px] font-bold tracking-[0.12em] transition-colors ${isDark ? "hover:text-[#D8BD88]" : "hover:text-[#A9874F]"} ${pathname === link.href ? (isDark ? "text-[#D8BD88]" : "text-[#A9874F]") : ""}`}>
              {link.label}
            </Link>
          ))}
          {isStudentArea ? (
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="flex min-h-11 items-center gap-2 border border-[#D5B77C]/70 px-4 text-[11px] font-bold tracking-[0.12em] transition-colors hover:bg-[#D5B77C] hover:text-[#421522] disabled:cursor-wait disabled:opacity-60"
            >
              <LogOut size={15} aria-hidden="true" />
              {loggingOut ? "Signing out…" : "Log out"}
            </button>
          ) : (
            <Link href="/join" className={`min-h-11 px-5 flex items-center border text-[11px] font-bold tracking-[0.12em] transition-colors ${isDark ? "border-[#D8BD88]/70 hover:bg-[#D8BD88] hover:text-[#650D18]" : "border-[#421522] bg-[#421522] text-[#FFF9F0] hover:bg-[#762D39]"}`}>
              Join Secret Santa
            </Link>
          )}
        </div>
        <button type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen((value) => !value)} className={`grid h-11 w-11 place-items-center border lg:hidden ${isDark ? "border-[#FFF9F0]/20" : "border-[#421522]/20"}`}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>
      {open && (
        <div className={`absolute inset-x-3 top-[76px] max-h-[calc(100dvh-92px)] overflow-y-auto border border-[#D8BD88]/25 ${isLandingPage ? "bg-[#650D18]" : "bg-[#421522]"} px-6 py-5 text-[#FFF9F0] shadow-2xl lg:hidden`}>
          {visibleLinks.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block border-b border-[#FFF9F0]/10 py-4 text-sm">{link.label}</Link>
          ))}
          {isStudentArea ? (
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 bg-[#D5B77C] text-xs font-bold text-[#421522] disabled:cursor-wait disabled:opacity-60"
            >
              <LogOut size={15} aria-hidden="true" />
              {loggingOut ? "Signing out…" : "Log out"}
            </button>
          ) : (
            <Link href="/join" onClick={() => setOpen(false)} className="mt-5 flex min-h-12 items-center justify-center bg-[#D5B77C] text-xs font-bold text-[#421522]">Join Secret Santa</Link>
          )}
        </div>
      )}
      {logoutError && (
        <p role="alert" className="mx-auto max-w-[1320px] px-5 py-2 text-sm text-[#FFF9F0] sm:px-8">
          {logoutError}
        </p>
      )}
    </header>
  );
}
