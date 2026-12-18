import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/authorization";
import { normalizeRosterKey, normalizeRosterName } from "@/lib/admin/roster";
import { prisma } from "@/lib/db/prisma";

const importSchema = z.object({
  eventId: z.string().cuid(),
  names: z.array(z.string().trim().min(2).max(100)).min(1).max(100),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const parsed = importSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Provide a valid event and at least one name." } },
        { status: 400 },
      );
    }
    const event = await prisma.event.findUnique({ where: { id: parsed.data.eventId } });
    if (!event) {
      return NextResponse.json(
        { ok: false, error: { code: "EVENT_NOT_FOUND", message: "Event not found." } },
        { status: 404 },
      );
    }
    const normalized = parsed.data.names.map(normalizeRosterName);
    const keys = [...new Set(normalized.map(normalizeRosterKey))];
    const existing = await prisma.rosterMember.findMany({
      where: { eventId: event.id, normalizedName: { in: keys } },
      select: { normalizedName: true },
    });
    const existingKeys = new Set(existing.map((member) => member.normalizedName));
    const importKeys = new Set<string>();
    let skippedDuplicates = 0;
    let skippedInvalid = 0;
    const membersToCreate: { eventId: string; fullName: string; normalizedName: string }[] = [];
    for (const name of normalized) {
      const key = normalizeRosterKey(name);
      if (name.length < 2 || name.length > 100) {
        skippedInvalid += 1;
      } else if (existingKeys.has(key) || importKeys.has(key)) {
        skippedDuplicates += 1;
      } else {
        importKeys.add(key);
        membersToCreate.push({ eventId: event.id, fullName: name, normalizedName: key });
      }
    }
    const result = await prisma.$transaction(async (tx) => {
      const created = await tx.rosterMember.createMany({ data: membersToCreate, skipDuplicates: true });
      return created.count;
    });
    return NextResponse.json({
      ok: true,
      data: {
        importedCount: result,
        skippedDuplicates,
        skippedInvalid,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
