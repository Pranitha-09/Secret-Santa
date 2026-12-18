"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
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
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Invalid email or password.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Sign in could not be completed. Check your connection and try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="velvet relative flex min-h-screen items-center justify-center px-5 py-16 text-[#FFF9F0]">
      <section className="w-full max-w-[460px] border border-[#D5B77C]/25 bg-[#FFF9F0] p-6 text-[#18212B] shadow-[0_30px_90px_rgba(33,23,25,.35)] sm:p-9">
        <span className="grid h-12 w-12 place-items-center rounded-full border border-[#421522]/15 text-[#421522]">
          <LockKeyhole size={20} aria-hidden="true" />
        </span>
        <p className="label mt-6 text-[#762D39]">Private administration</p>
        <h1 className="font-editorial mt-3 text-[42px] leading-none text-[#421522]">Admin sign in</h1>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <div>
            <label htmlFor="email" className="label text-[#421522]/75">Email address</label>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="username" required enterKeyHint="next" className="mt-3 h-14 w-full border border-[#421522]/15 px-4 outline-none focus:border-[#A9874F]" />
          </div>
          <div>
            <label htmlFor="password" className="label text-[#421522]/75">Password</label>
            <div className="relative mt-3">
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required enterKeyHint="go" className="h-14 w-full border border-[#421522]/15 px-4 pr-12 outline-none focus:border-[#A9874F]" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-0 top-0 grid h-14 w-12 place-items-center text-[#421522]/60">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="border-l-2 border-[#762D39] pl-4 text-sm text-[#762D39]">{error}</p>}
          <button type="submit" disabled={loading} className="min-h-14 w-full bg-[#421522] text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:opacity-60">
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
