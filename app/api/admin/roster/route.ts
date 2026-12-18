import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { getActiveEvent } from "@/lib/admin/event";
import { normalizeRosterKey, normalizeRosterName } from "@/lib/admin/roster";
import { prisma } from "@/lib/db/prisma";
import { addRosterMemberSchema } from "@/lib/validation/admin";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() ?? "";
    const event = await getActiveEvent();
    if (!event) {
      return NextResponse.json({ ok: true, data: { event: null, members: [] } });
    }

    const members = await prisma.rosterMember.findMany({
      where: {
        eventId: event.id,
        isActive: true,
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: "insensitive" } },
                { normalizedName: { contains: normalizeRosterKey(search), mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { registration: { select: { id: true, status: true } } },
      orderBy: { fullName: "asc" },
    });
    return NextResponse.json({ ok: true, data: { event, members } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => null);
    const parsed = addRosterMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Enter a valid name." } },
        { status: 400 },
      );
    }
    const name = normalizeRosterName(parsed.data.name);
    const key = normalizeRosterKey(name);
    const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId } });
    if (!event) {
      return NextResponse.json(
        { ok: false, error: { code: "EVENT_NOT_FOUND", message: "Event not found." } },
        { status: 404 },
      );
    }
    const duplicate = await prisma.rosterMember.findFirst({
      where: { eventId: event.id, normalizedName: key },
    });
    if (duplicate) {
      return NextResponse.json(
        { ok: false, error: { code: "DUPLICATE_NAME", message: "This name is already in the roster." } },
        { status: 409 },
      );
    }
    const member = await prisma.rosterMember.create({
      data: { eventId: event.id, fullName: name, normalizedName: key },
    });
    return NextResponse.json({ ok: true, data: { member } }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
