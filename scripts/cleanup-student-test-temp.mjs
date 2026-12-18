import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const tempEvents = await prisma.event.findMany({
  where: { title: { startsWith: "Temporary Student Auth" } },
  select: { id: true },
});
for (const event of tempEvents) {
  await prisma.event.delete({ where: { id: event.id } });
}
console.log(JSON.stringify({ cleanedEvents: tempEvents.length }));
await prisma.$disconnect();
