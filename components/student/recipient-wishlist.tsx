import { Gift } from "lucide-react";
import type { WishlistContent } from "@/lib/validation/wishlists";

export function RecipientWishlist({
  wishlist,
}: {
  wishlist: WishlistContent | null;
}) {
  return (
    <section className="mt-12 border border-[#D5B77C]/30 bg-[#FFF9F0]/[0.06] p-5 text-left sm:p-8">
      <div className="flex items-center gap-3">
        <Gift className="shrink-0 text-[#D5B77C]" aria-hidden="true" />
        <h2 className="font-editorial text-2xl text-[#FFF9F0] sm:text-3xl">
          Your Secret Santa&apos;s Wishlist 🎁
        </h2>
      </div>
      {!wishlist ? (
        <p className="mt-5 text-sm leading-7 text-[#FFF9F0]/70">
          Your Secret Santa hasn&apos;t added a wishlist yet.
        </p>
      ) : (
        <div className="mt-6 space-y-6 text-sm leading-7 text-[#FFF9F0]/80">
          {wishlist.giftIdeas.length > 0 && (
            <div>
              <h3 className="label text-[#D5B77C]">Gift ideas</h3>
              <ul className="mt-2 list-inside list-disc space-y-1">
                {wishlist.giftIdeas.map((idea) => <li key={idea}>{idea}</li>)}
              </ul>
            </div>
          )}
          {wishlist.thingsILove && (
            <div>
              <h3 className="label text-[#D5B77C]">Things I love</h3>
              <p className="mt-2 whitespace-pre-wrap">{wishlist.thingsILove}</p>
            </div>
          )}
          {wishlist.thingsToAvoid && (
            <div>
              <h3 className="label text-[#D5B77C]">Things I would prefer to avoid</h3>
              <p className="mt-2 whitespace-pre-wrap">{wishlist.thingsToAvoid}</p>
            </div>
          )}
          {wishlist.additionalNote && (
            <div>
              <h3 className="label text-[#D5B77C]">A note</h3>
              <p className="mt-2 whitespace-pre-wrap">{wishlist.additionalNote}</p>
            </div>
          )}
          {!wishlist.giftIdeas.length &&
            !wishlist.thingsILove &&
            !wishlist.thingsToAvoid &&
            !wishlist.additionalNote && (
              <p>No gift preferences have been added yet.</p>
            )}
        </div>
      )}
    </section>
  );
}
