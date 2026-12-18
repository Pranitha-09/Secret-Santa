import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { AuthorizationError } from "@/lib/auth/authorization";
import { clearAdminSessionCookie } from "@/lib/admin/session";
import { prisma } from "@/lib/db/prisma";
import { passwordChangeSchema } from "@/lib/validation/password-change";

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  let admin: Awaited<ReturnType<typeof requireAdmin>>;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return jsonResponse(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Please sign in again." } },
        401,
      );
    }
    throw error;
  }

  const parsed = passwordChangeSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    const fields = parsed.error.issues.reduce<Record<string, string>>(
      (errors, issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && !errors[field]) {
          errors[field] = issue.message;
        }
        return errors;
      },
      {},
    );
    return jsonResponse(
      {
        ok: false,
        error: {
          code: "INVALID_INPUT",
          message: "Check the highlighted password fields.",
          fields,
        },
      },
      400,
    );
  }

  const { currentPassword, newPassword } = parsed.data;
  const account = await prisma.admin.findUnique({
    where: { id: admin.id },
    select: { passwordHash: true },
  });
  if (!account) {
    return jsonResponse(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Please sign in again." } },
      401,
    );
  }

  if (!(await bcrypt.compare(currentPassword, account.passwordHash))) {
    return jsonResponse(
      {
        ok: false,
        error: {
          code: "CURRENT_PASSWORD_INVALID",
          message: "Your current password is incorrect.",
        },
      },
      400,
    );
  }

  if (await bcrypt.compare(newPassword, account.passwordHash)) {
    return jsonResponse(
      {
        ok: false,
        error: {
          code: "PASSWORD_UNCHANGED",
          message: "Choose a password different from your current one.",
          fields: {
            newPassword: "Choose a password different from your current one.",
          },
        },
      },
      400,
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const updated = await prisma.admin.updateMany({
    where: {
      id: admin.id,
      authVersion: admin.authVersion,
      passwordHash: account.passwordHash,
    },
    data: {
      passwordHash,
      authVersion: { increment: 1 },
    },
  });

  if (updated.count !== 1) {
    const response = jsonResponse(
      {
        ok: false,
        error: {
          code: "SESSION_STALE",
          message: "Your session has changed. Sign in again to continue.",
        },
      },
      409,
    );
    response.cookies.set(clearAdminSessionCookie());
    return response;
  }

  const response = jsonResponse({
    ok: true,
    data: { passwordChanged: true },
  });
  response.cookies.set(clearAdminSessionCookie());
  return response;
}
