import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChristmasBackground } from "@/components/shared/christmas-background";
import { WishlistForm } from "@/components/student/wishlist-form";
import {
  requireStudent,
  StudentAuthorizationError,
} from "@/lib/student/authorization";

export const instant = false;

export default async function WishlistPage() {
  await connection();
  try {
    await requireStudent();
  } catch (error) {
    if (error instanceof StudentAuthorizationError) redirect("/login");
    throw error;
  }

  return (
    <section className="relative isolate min-h-[860px] px-5 pb-20 pt-32 sm:px-8">
      <ChristmasBackground variant="cream" atmosphere particles />
      <div className="relative z-10 mx-auto max-w-[880px]">
        <header className="border-b border-[#421522]/12 pb-8">
          <p className="label text-[#762D39]">A little inspiration</p>
          <h1 className="font-editorial mt-4 text-[42px] leading-[1.02] text-[#421522] sm:text-[62px]">
            Your wishlist.
          </h1>
          <p className="mt-5 max-w-[620px] text-sm leading-7 text-[#18212B]/65">
            Share a few thoughtful hints with your Secret Santa. Your wishlist
            is private and is shown only to the participant assigned to you.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-[0.12em] text-[#762D39] underline underline-offset-4"
          >
            Back to dashboard
          </Link>
        </header>
        <WishlistForm />
      </div>
    </section>
  );
}
