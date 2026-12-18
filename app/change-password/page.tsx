import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/shared/change-password-form";
import { ChristmasBackground } from "@/components/shared/christmas-background";
import {
  requireStudent,
  StudentAuthorizationError,
} from "@/lib/student/authorization";

export const instant = false;

export default async function StudentChangePasswordPage() {
  await connection();
  try {
    await requireStudent();
  } catch (error) {
    if (error instanceof StudentAuthorizationError) redirect("/login");
    throw error;
  }

  return (
    <section className="relative isolate min-h-[820px] px-5 pb-20 pt-32 sm:px-8">
      <ChristmasBackground variant="cream" atmosphere particles />
      <div className="relative z-10 mx-auto max-w-[680px]">
        <header className="border-b border-[#421522]/12 pb-7">
          <p className="label text-[#762D39]">Account security</p>
          <h1 className="font-editorial mt-4 text-[46px] leading-none text-[#421522] sm:text-[58px]">
            Change password.
          </h1>
          <p className="mt-5 max-w-[560px] text-sm leading-7 text-[#18212B]/65">
            Confirm your current password to set a new one. Changing it signs
            out all existing sessions.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-[0.12em] text-[#762D39] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A9874F]"
          >
            Back to dashboard
          </Link>
        </header>
        <ChangePasswordForm endpoint="/api/student/change-password" loginHref="/login" />
      </div>
    </section>
  );
}
