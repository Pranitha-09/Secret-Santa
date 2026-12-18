import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const baseEvent = await prisma.event.findFirst({
  where: { lifecycleStatus: "ACTIVE" },
  orderBy: { createdAt: "desc" },
});
if (!baseEvent) throw new Error("No active event.");
const admin = await prisma.admin.findFirst({
  orderBy: { createdAt: "asc" },
});
if (!admin) throw new Error("No admin.");

const suffix = Date.now();
const event = await prisma.event.create({
  data: {
    title: `Temporary Student Auth ${suffix}`,
    edition: "Isolated Test",
    lifecycleStatus: "ACTIVE",
    registrationStatus: "CLOSED",
    matchingStatus: "NOT_GENERATED",
    status: "CLOSED",
    createdById: admin.id,
  },
});
const member = await prisma.rosterMember.create({
  data: {
    eventId: event.id,
    fullName: `Temporary Student ${suffix}`,
    normalizedName: `temporary student ${suffix}`,
    rollNumber: `TEST-${suffix}`,
  },
});
const registration = await prisma.registration.create({
  data: {
    eventId: event.id,
    rosterMemberId: member.id,
    status: "APPROVED",
    approvedAt: new Date(),
    approvedById: admin.id,
  },
});

const baseUrl = "http://localhost:3000";
const payload = {
  rollNumber: member.rollNumber,
  password: "Temporary-Password-123!",
  confirmPassword: "Temporary-Password-123!",
};
const registerResponse = await fetch(`${baseUrl}/api/student/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
const registerBody = await registerResponse.json();

const duplicateResponse = await fetch(`${baseUrl}/api/student/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
const duplicateBody = await duplicateResponse.json();

const loginResponse = await fetch(`${baseUrl}/api/student/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    rollNumber: member.rollNumber,
    password: payload.password,
  }),
});
const loginBody = await loginResponse.json();
const setCookie = loginResponse.headers.get("set-cookie");
const cookie = setCookie?.split(";")[0] ?? "";

const [sessionResponse, dashboardResponse, revealResponse] = await Promise.all([
  fetch(`${baseUrl}/api/student/session`, { headers: { Cookie: cookie } }),
  fetch(`${baseUrl}/api/student/dashboard`, { headers: { Cookie: cookie } }),
  fetch(`${baseUrl}/api/student/reveal`, { headers: { Cookie: cookie } }),
]);

const [sessionBody, dashboardBody, revealBody] = await Promise.all([
  sessionResponse.json(),
  dashboardResponse.json(),
  revealResponse.json(),
]);

await prisma.registration.delete({ where: { id: registration.id } });
await prisma.rosterMember.delete({ where: { id: member.id } });
await prisma.event.delete({ where: { id: event.id } });

console.log(JSON.stringify({
  registerStatus: registerResponse.status,
  registerOk: registerBody.ok,
  duplicateStatus: duplicateResponse.status,
  duplicateCode: duplicateBody.error?.code,
  loginStatus: loginResponse.status,
  loginOk: loginBody.ok,
  sessionStatus: sessionResponse.status,
  sessionOk: sessionBody.ok,
  dashboardStatus: dashboardResponse.status,
  dashboardOk: dashboardBody.ok,
  revealStatus: revealResponse.status,
  revealAvailable: revealBody.data?.revealAvailable,
  realEventRegistrationsUntouched:
    await prisma.registration.count({ where: { eventId: baseEvent.id } }),
  realEventAssignmentsUntouched:
    await prisma.assignment.count({ where: { eventId: baseEvent.id } }),
}, null, 2));
await prisma.$disconnect();
