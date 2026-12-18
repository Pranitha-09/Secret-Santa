import Link from "next/link";
import { ChangePasswordForm } from "@/components/shared/change-password-form";

export default function AdminChangePasswordPage() {
  return (
    <main className="min-h-screen bg-[#F4EADF] px-5 pb-16 pt-28 text-[#18212B] sm:px-8">
      <div className="mx-auto max-w-[680px]">
        <header className="border-b border-[#421522]/12 pb-7">
          <p className="label text-[#762D39]">Administration · Account security</p>
          <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[58px]">
            Change password.
          </h1>
          <p className="mt-5 max-w-[560px] text-sm leading-7 text-[#18212B]/65">
            Confirm your current password to set a new one. Changing it signs
            out all existing sessions.
          </p>
          <Link
            href="/admin"
            className="mt-5 inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-[0.12em] text-[#762D39] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A9874F]"
          >
            Back to dashboard
          </Link>
        </header>
        <ChangePasswordForm endpoint="/api/admin/change-password" loginHref="/admin/login" />
      </div>
    </main>
  );
}
