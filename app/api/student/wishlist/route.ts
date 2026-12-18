import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import {
  requireStudent,
  StudentAuthorizationError,
} from "@/lib/student/authorization";
import {
  createWishlistSchema,
  parseWishlistContent,
  updateWishlistSchema,
} from "@/lib/validation/wishlists";
import { prisma } from "@/lib/db/prisma";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
};

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: privateHeaders });
}

function invalidBodyResponse(
  error?: string,
  fields?: Partial<Record<string, string[]>>,
) {
  return jsonResponse({
    ok: false,
    error: {
      code: "VALIDATION_ERROR",
      message: error ?? "Check the wishlist fields and try again.",
      ...(fields ? { fields } : {}),
    },
  }, 400);
}

function handleWishlistError(error: unknown, operation: string) {
  if (error instanceof StudentAuthorizationError) {
    return jsonResponse(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Student authentication required." } },
      401,
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return jsonResponse(
        { ok: false, error: { code: "WISHLIST_ALREADY_EXISTS", message: "A wishlist already exists. Reload to edit it." } },
        409,
      );
    }
    if (error.code === "P2025") {
      return jsonResponse(
        { ok: false, error: { code: "WISHLIST_NOT_FOUND", message: "Create a wishlist before editing it." } },
        404,
      );
    }
  }
  console.error(`Student wishlist ${operation} failed.`, error);
  return jsonResponse(
    { ok: false, error: { code: "WISHLIST_FAILED", message: "Could not save or load the wishlist." } },
    500,
  );
}

async function readRequestBody(request: Request) {
  try {
    return { body: await request.json() as unknown };
  } catch {
    return { response: invalidBodyResponse("Request body must be valid JSON.") };
  }
}

export async function GET() {
  try {
    const account = await requireStudent();
    const wishlist = await prisma.wishlist.findUnique({
      where: { registrationId: account.registrationId },
      select: { items: true },
    });
    return jsonResponse({
      ok: true,
      data: {
        wishlist: wishlist ? parseWishlistContent(wishlist.items) : null,
      },
    });
  } catch (error) {
    return handleWishlistError(error, "GET");
  }
}

export async function POST(request: Request) {
  try {
    const account = await requireStudent();
    const requestBody = await readRequestBody(request);
    if ("response" in requestBody) return requestBody.response;
    const parsed = createWishlistSchema.safeParse(requestBody.body);
    if (!parsed.success) {
      return invalidBodyResponse(
        "Check the wishlist fields and try again.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const wishlist = await prisma.wishlist.create({
      data: {
        registrationId: account.registrationId,
        items: parsed.data,
      },
      select: { items: true },
    });
    return jsonResponse(
      { ok: true, data: { wishlist: parseWishlistContent(wishlist.items) } },
      201,
    );
  } catch (error) {
    return handleWishlistError(error, "POST");
  }
}

export async function PATCH(request: Request) {
  try {
    const account = await requireStudent();
    const requestBody = await readRequestBody(request);
    if ("response" in requestBody) return requestBody.response;
    const parsed = updateWishlistSchema.safeParse(requestBody.body);
    if (!parsed.success) {
      return invalidBodyResponse(
        "Check the wishlist fields and try again.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const existing = await prisma.wishlist.findUnique({
      where: { registrationId: account.registrationId },
      select: { items: true },
    });
    if (!existing) {
      return jsonResponse(
        { ok: false, error: { code: "WISHLIST_NOT_FOUND", message: "Create a wishlist before editing it." } },
        404,
      );
    }
    const items = {
      ...parseWishlistContent(existing.items),
      ...parsed.data,
    };

    const wishlist = await prisma.wishlist.update({
      where: { registrationId: account.registrationId },
      data: { items },
      select: { items: true },
    });
    return jsonResponse({
      ok: true,
      data: { wishlist: parseWishlistContent(wishlist.items) },
    });
  } catch (error) {
    return handleWishlistError(error, "PATCH");
  }
}
