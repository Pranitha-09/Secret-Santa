import { z } from "zod";

export const wishlistContentSchema = z.object({
  giftIdeas: z.array(z.string().min(1).max(160)).max(5),
  thingsILove: z.string().max(1000),
  thingsToAvoid: z.string().max(1000),
  additionalNote: z.string().max(500),
}).strict();

export type WishlistContent = z.infer<typeof wishlistContentSchema>;

const wishlistInputFields = {
  giftIdeas: z.array(z.string().trim().max(160)).max(5),
  thingsILove: z.string().trim().max(1000),
  thingsToAvoid: z.string().trim().max(1000),
  additionalNote: z.string().trim().max(500),
};

export const createWishlistSchema = z.object({
  giftIdeas: wishlistInputFields.giftIdeas.optional().default([]),
  thingsILove: wishlistInputFields.thingsILove.optional().default(""),
  thingsToAvoid: wishlistInputFields.thingsToAvoid.optional().default(""),
  additionalNote: wishlistInputFields.additionalNote.optional().default(""),
}).strict().transform((wishlist) => ({
  ...wishlist,
  giftIdeas: wishlist.giftIdeas.filter((idea) => idea.length > 0),
}));

export const updateWishlistSchema = z.object(wishlistInputFields).partial().strict()
  .refine((wishlist) => Object.keys(wishlist).length > 0, {
    message: "Provide at least one wishlist field to update.",
  })
  .transform((wishlist) => ({
    ...wishlist,
    ...(wishlist.giftIdeas === undefined
      ? {}
      : { giftIdeas: wishlist.giftIdeas.filter((idea) => idea.length > 0) }),
  }));

export function parseWishlistContent(value: unknown): WishlistContent {
  const parsed = wishlistContentSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error("Stored wishlist content is invalid.");
  }
  return parsed.data;
}
