import { prisma } from "@/lib/db/prisma";

export async function getActiveEvent() {
  return prisma.event.findFirst({
    where: { lifecycleStatus: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });
}
