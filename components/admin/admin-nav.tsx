"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Gift, KeyRound, LogOut, Menu, Users, X } from "lucide-react";

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout could not be completed. Please try again.");
      setOpen(false);
      router.replace("/admin/login");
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
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#D5B77C]/20 bg-[#421522] text-[#FFF9F0]">
      <nav className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-5 sm:px-8" aria-label="Admin navigation">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-[#D5B77C]/40"><Gift size={16} /></span>
          <span><span className="font-editorial block text-lg leading-none">Secret Santa</span><span className="mt-1 block text-[8px] font-bold tracking-[0.28em] text-[#D5B77C]">ADMIN</span></span>
        </Link>
        <div className="hidden items-center gap-4 lg:flex">
          <Link href="/admin" className={`text-xs font-bold ${pathname === "/admin" ? "text-[#D5B77C]" : "text-[#FFF9F0]/75"}`}>Dashboard</Link>
          <Link href="/admin/roster" className={`text-xs font-bold ${pathname.startsWith("/admin/roster") ? "text-[#D5B77C]" : "text-[#FFF9F0]/75"}`}>Roster</Link>
          <Link href="/admin/events" className={`text-xs font-bold ${pathname.startsWith("/admin/events") ? "text-[#D5B77C]" : "text-[#FFF9F0]/75"}`}>Events</Link>
          <Link href="/admin/matching" className={`text-xs font-bold ${pathname.startsWith("/admin/matching") ? "text-[#D5B77C]" : "text-[#FFF9F0]/75"}`}>Matching</Link>
          <Link href="/admin/registrations" className={`text-xs font-bold ${pathname.startsWith("/admin/registrations") ? "text-[#D5B77C]" : "text-[#FFF9F0]/75"}`}>Registrations</Link>
          <Link href="/admin/wishlists" className={`text-xs font-bold ${pathname.startsWith("/admin/wishlists") ? "text-[#D5B77C]" : "text-[#FFF9F0]/75"}`}>Wishlists</Link>
          <Link href="/admin/change-password" aria-label="Change password" className={`whitespace-nowrap text-xs font-bold ${pathname === "/admin/change-password" ? "text-[#D5B77C]" : "text-[#FFF9F0]/75"}`}>Change password</Link>
          <button type="button" onClick={logout} disabled={loggingOut} className="flex min-h-10 items-center gap-2 border border-[#D5B77C]/35 px-4 text-xs font-bold disabled:cursor-wait disabled:opacity-60"><LogOut size={15} />{loggingOut ? "Signing out…" : "Logout"}</button>
        </div>
        <button type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close admin navigation" : "Open admin navigation"} aria-expanded={open} className="grid h-11 w-11 place-items-center border border-[#FFF9F0]/20 lg:hidden">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-[#FFF9F0]/10 bg-[#421522] px-5 py-4 lg:hidden">
          <Link href="/admin" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#FFF9F0]/10 text-sm"><Users size={16} />Dashboard</Link>
          <Link href="/admin/roster" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#FFF9F0]/10 text-sm"><Users size={16} />Roster</Link>
          <Link href="/admin/events" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#FFF9F0]/10 text-sm"><CalendarDays size={16} />Events</Link>
          <Link href="/admin/matching" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#FFF9F0]/10 text-sm"><Gift size={16} />Matching</Link>
          <Link href="/admin/registrations" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#FFF9F0]/10 text-sm"><Users size={16} />Registrations</Link>
          <Link href="/admin/wishlists" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#FFF9F0]/10 text-sm"><Gift size={16} />Wishlists</Link>
          <Link href="/admin/change-password" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 border-b border-[#FFF9F0]/10 text-sm"><KeyRound size={16} />Change password</Link>
          <button type="button" onClick={logout} disabled={loggingOut} className="flex min-h-12 w-full items-center gap-3 text-sm disabled:cursor-wait disabled:opacity-60"><LogOut size={16} />{loggingOut ? "Signing out…" : "Logout"}</button>
        </div>
      )}
      {logoutError && (
        <p role="alert" className="mx-auto max-w-[1180px] px-5 pb-3 text-sm text-[#FFD9D9] sm:px-8">
          {logoutError}
        </p>
      )}
    </header>
  );
}
