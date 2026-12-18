"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { ChristmasBackground } from "@/components/shared/christmas-background";

export default function RegisterAccountPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"rollNumber" | "password" | "confirmPassword", string>>
  >({});
  const submitting = useRef(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError("");
    setSuccess("");
    setFieldErrors({});
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/student/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rollNumber: form.get("rollNumber"),
          password: form.get("password"),
          confirmPassword: form.get("confirmPassword"),
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        const fields = payload.error?.fields as
          | Partial<Record<"rollNumber" | "password" | "confirmPassword", string[]>>
          | undefined;
        if (fields) {
          setFieldErrors({
            rollNumber: fields.rollNumber?.[0],
            password: fields.password?.[0],
            confirmPassword: fields.confirmPassword?.[0],
          });
        }
        setError(payload.error?.message ?? "Account could not be created.");
        return;
      }
      setSuccess("Your student account was created. You can now sign in.");
    } catch {
      setError("Account creation could not be completed. Check your connection and try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="relative isolate min-h-[820px] px-5 pb-16 pt-32 text-[#18212B] sm:px-8">
      <ChristmasBackground variant="cream" atmosphere particles />
      <div className="relative z-10 mx-auto grid max-w-[980px] gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
        <div>
          <p className="label text-[#762D39]">Approved students</p>
          <h1 className="font-editorial mt-5 text-[52px] leading-[1] text-[#421522] sm:text-[68px]">
            Create your account.
          </h1>
          <p className="mt-6 max-w-[430px] leading-8 text-[#18212B]/62">
            Use the roll number that belongs to your approved active-event registration.
          </p>
          <div className="mt-7 flex gap-3 border-t border-[#421522]/12 pt-5 text-sm text-[#18212B]/60">
            <ShieldCheck size={18} className="shrink-0 text-[#A9874F]" />
            Roll-number eligibility and approval are verified on the server.
          </div>
        </div>
        <form onSubmit={submit} className="border border-[#421522]/12 bg-[#FFF9F0] p-6 shadow-[0_24px_70px_rgba(84,27,42,.08)] sm:p-8">
          <KeyRound size={20} className="text-[#A9874F]" aria-hidden="true" />
          <h2 className="font-editorial mt-5 text-4xl text-[#421522]">Student account</h2>
          <div className="mt-7 space-y-5">
            <div>
              <label htmlFor="rollNumber" className="label text-[#421522]/75">Roll number</label>
              <input id="rollNumber" name="rollNumber" type="text" required maxLength={50} aria-invalid={Boolean(fieldErrors.rollNumber)} aria-describedby={fieldErrors.rollNumber ? "roll-number-error" : undefined} autoComplete="username" enterKeyHint="next" className="mt-3 h-14 w-full border border-[#421522]/15 px-4 outline-none focus:border-[#A9874F]" />
              {fieldErrors.rollNumber && <p id="roll-number-error" className="mt-2 text-sm text-[#762D39]">{fieldErrors.rollNumber}</p>}
            </div>
            <div>
              <label htmlFor="password" className="label text-[#421522]/75">Password</label>
              <input id="password" name="password" type="password" required minLength={12} maxLength={128} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "password-error" : undefined} autoComplete="new-password" enterKeyHint="next" className="mt-3 h-14 w-full border border-[#421522]/15 px-4 outline-none focus:border-[#A9874F]" />
              {fieldErrors.password && <p id="password-error" className="mt-2 text-sm text-[#762D39]">{fieldErrors.password}</p>}
            </div>
            <div>
              <label htmlFor="confirmPassword" className="label text-[#421522]/75">Confirm password</label>
              <input id="confirmPassword" name="confirmPassword" type="password" required minLength={12} maxLength={128} aria-invalid={Boolean(fieldErrors.confirmPassword)} aria-describedby={fieldErrors.confirmPassword ? "confirm-password-error" : undefined} autoComplete="new-password" enterKeyHint="go" className="mt-3 h-14 w-full border border-[#421522]/15 px-4 outline-none focus:border-[#A9874F]" />
              {fieldErrors.confirmPassword && <p id="confirm-password-error" className="mt-2 text-sm text-[#762D39]">{fieldErrors.confirmPassword}</p>}
            </div>
          </div>
          {error && <p role="alert" className="mt-5 border-l-2 border-[#762D39] pl-4 text-sm text-[#762D39]">{error}</p>}
          {success && <p role="status" className="mt-5 border-l-2 border-[#142D27] pl-4 text-sm text-[#142D27]">{success}</p>}
          <button type="submit" disabled={loading} className="mt-6 min-h-14 w-full bg-[#421522] text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] disabled:opacity-50">
            {loading ? "Creating…" : "Create Account"}
          </button>
          <p className="mt-5 text-sm text-[#18212B]/55">Already created an account? <Link href="/login" className="font-bold text-[#762D39] underline">Sign in</Link>.</p>
        </form>
      </div>
    </section>
  );
}
