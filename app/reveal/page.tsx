import { redirect } from "next/navigation";
import Link from "next/link";
import { ChristmasBackground } from "@/components/shared/christmas-background";
import { StudentReveal } from "@/components/student/student-reveal";
import { RecipientWishlist } from "@/components/student/recipient-wishlist";
import {
  requireStudent,
  StudentAuthorizationError,
} from "@/lib/student/authorization";
import { prisma } from "@/lib/db/prisma";
import { parseWishlistContent, type WishlistContent } from "@/lib/validation/wishlists";

export const instant = false;

export default async function RevealPage() {
  let account;
  try {
    account = await requireStudent();
  } catch (error) {
    if (error instanceof StudentAuthorizationError) redirect("/login");
    throw error;
  }
  let recipientName: string | null = null;
  let recipientWishlist: WishlistContent | null = null;
  if (account.event.matchingStatus === "GENERATED") {
    const assignment = await prisma.assignment.findFirst({
      where: {
        eventId: account.eventId,
        giverRegistrationId: account.registrationId,
        recipientRegistration: {
          is: { eventId: account.eventId, status: "APPROVED" },
        },
      },
      select: {
        recipientRegistration: {
          select: {
            rosterMember: { select: { fullName: true } },
            wishlist: { select: { items: true } },
          },
        },
      },
    });
    recipientName = assignment?.recipientRegistration.rosterMember.fullName ?? null;
    if (assignment?.recipientRegistration.wishlist) {
      recipientWishlist = parseWishlistContent(assignment.recipientRegistration.wishlist.items);
    }
  }
  return (
    <section className="velvet relative isolate flex min-h-[820px] items-center justify-center overflow-hidden px-5 pb-16 pt-32 text-center text-[#FFF9F0] sm:px-8">
      <ChristmasBackground variant="burgundy" atmosphere snow particles />
      <div className="relative z-10 mx-auto max-w-[760px]">
        <p className="label text-[#D5B77C]">A private moment</p>
        <h1 className="font-editorial mt-5 text-balance text-[52px] leading-[1] tracking-[-0.04em] sm:text-[68px]">
          Someone special is waiting.
        </h1>
        <StudentReveal
          recipientName={recipientName}
          matchingGenerated={account.event.matchingStatus === "GENERATED"}
        />
        {recipientName && <RecipientWishlist wishlist={recipientWishlist} />}
        <Link
          href="/dashboard"
          className="mt-8 inline-flex min-h-12 items-center justify-center border border-[#D5B77C]/60 px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0]"
        >
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}
