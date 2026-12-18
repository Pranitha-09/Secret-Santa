import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { getActiveEvent } from "@/lib/admin/event";
import { normalizeRosterKey, normalizeRosterName } from "@/lib/admin/roster";
import { prisma } from "@/lib/db/prisma";

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') {
      field += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error("The CSV contains an unterminated quote.");
  row.push(field);
  rows.push(row);
  return rows.filter((candidate) => candidate.some((value) => value.trim()));
}

export async function GET() {
  try {
    await requireAdmin();
    const template = "name\nAnanya\nPranitha\nSneha\nVaishnavi\nHarika\n";
    return new NextResponse(template, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="secret-santa-roster-template.csv"',
      },
    });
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
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { ok: false, error: { code: "INVALID_REQUEST", message: "Upload a CSV file." } },
        { status: 400 },
      );
    }
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: { code: "FILE_REQUIRED", message: "Select a CSV file." } },
        { status: 400 },
      );
    }
    if (file.size > 100 * 1024) {
      return NextResponse.json(
        { ok: false, error: { code: "FILE_TOO_LARGE", message: "CSV files must be 100 KB or smaller." } },
        { status: 413 },
      );
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      return NextResponse.json(
        { ok: false, error: { code: "INVALID_FILE", message: "Only .csv files are accepted." } },
        { status: 400 },
      );
    }
    let rows: string[][];
    try {
      rows = parseCsv(await file.text());
    } catch (error) {
      return NextResponse.json(
        { ok: false, error: { code: "INVALID_CSV", message: error instanceof Error ? error.message : "The CSV could not be parsed." } },
        { status: 400 },
      );
    }
    if (rows.length < 1) {
      return NextResponse.json(
        { ok: false, error: { code: "INVALID_CSV", message: "The CSV has no header row." } },
        { status: 400 },
      );
    }
    const header = rows[0].map((value) => value.trim().toLowerCase());
    const nameIndex = header.indexOf("name");
    if (nameIndex < 0) {
      return NextResponse.json(
        { ok: false, error: { code: "MISSING_NAME_COLUMN", message: 'The CSV must contain a "name" column.' } },
        { status: 400 },
      );
    }
    const event = await getActiveEvent();
    if (!event) {
      return NextResponse.json(
        { ok: false, error: { code: "NO_ACTIVE_EVENT", message: "Create an event before importing a roster." } },
        { status: 409 },
      );
    }
    const existing = await prisma.rosterMember.findMany({
      where: { eventId: event.id },
      select: { normalizedName: true },
    });
    const existingKeys = new Set(existing.map((member) => member.normalizedName));
    const uploadedKeys = new Set<string>();
    const preview = rows.slice(1).map((row, index) => {
      const rawName = row[nameIndex] ?? "";
      const name = normalizeRosterName(rawName);
      const key = normalizeRosterKey(name);
      let reason = "";
      if (name.length < 2) reason = "Name is empty or too short.";
      else if (name.length > 100) reason = "Name exceeds 100 characters.";
      else if (uploadedKeys.has(key)) reason = "Duplicate name within this CSV.";
      else if (existingKeys.has(key)) reason = "Name already exists in the roster.";
      if (!reason) uploadedKeys.add(key);
      return { row: index + 2, name, valid: !reason, reason };
    });
    return NextResponse.json({
      ok: true,
      data: {
        eventId: event.id,
        preview,
        validCount: preview.filter((row) => row.valid).length,
        invalidCount: preview.filter((row) => !row.valid).length,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
