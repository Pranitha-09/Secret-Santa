"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Gift, LockKeyhole } from "lucide-react";
import { ChristmasBackground } from "@/components/shared/christmas-background";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rollNumber: form.get("rollNumber"),
          password: form.get("password"),
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Invalid roll number or password.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Sign in could not be completed. Check your connection and try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }
  return (
    <section className="relative isolate grid min-h-[820px] items-center px-5 pb-16 pt-32 sm:px-8 lg:grid-cols-2">
      <ChristmasBackground variant="burgundy" atmosphere />
      <div className="relative z-10 mx-auto w-full max-w-[520px] text-[#FFF9F0] lg:mx-0 lg:ml-auto lg:mr-[12%]">
        <Gift className="text-[#D5B77C]" aria-hidden="true" />
        <p className="label mt-6 text-[#D5B77C]">Participant access</p>
        <h1 className="font-editorial mt-5 text-balance text-[58px] leading-[1] tracking-[-0.04em] sm:text-[72px]">Your little Christmas secret.</h1>
        <p className="mt-6 max-w-[420px] leading-8 text-[#FFF9F0]/62">Sign in privately to view your event status and, when assignments are ready, your own recipient.</p>
      </div>
      <div className="relative z-10 mx-auto mt-12 w-full max-w-[520px] bg-[#FFF9F0] p-6 text-[#18212B] shadow-[0_30px_90px_rgba(33,23,25,.28)] sm:p-10 lg:mr-auto lg:mt-0 lg:ml-[12%]">
        <LockKeyhole size={20} className="text-[#A9874F]" aria-hidden="true" />
        <h2 className="font-editorial mt-5 text-4xl text-[#421522]">Participant Login</h2>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <div>
            <label htmlFor="rollNumber" className="label text-[#421522]/75">Roll number</label>
            <input id="rollNumber" name="rollNumber" type="text" required maxLength={50} autoComplete="username" enterKeyHint="next" placeholder="Enter your roll number" className="mt-3 h-14 w-full border border-[#421522]/15 px-4 outline-none transition-colors focus:border-[#A9874F]" />
          </div>
          <div>
            <label htmlFor="password" className="label text-[#421522]/75">Password</label>
            <input id="password" name="password" type="password" required maxLength={128} autoComplete="current-password" enterKeyHint="go" placeholder="Enter your password" className="mt-3 h-14 w-full border border-[#421522]/15 px-4 outline-none transition-colors focus:border-[#A9874F]" />
          </div>
          {error && <p role="alert" className="border-l-2 border-[#762D39] pl-4 text-sm text-[#762D39]">{error}</p>}
          <button type="submit" disabled={loading} className="flex min-h-14 w-full items-center justify-center bg-[#421522] text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] transition-colors hover:bg-[#762D39] disabled:opacity-60">{loading ? "Signing in…" : "Enter the Celebration"}</button>
        </form>
        <p className="mt-6 text-xs leading-6 text-[#18212B]/45">First time here? <Link href="/register-account" className="font-bold text-[#762D39] underline">Create your student account</Link>.</p>
      </div>
    </section>
  );
}
