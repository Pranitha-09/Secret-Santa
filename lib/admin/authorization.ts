import { prisma } from "@/lib/db/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { AuthorizationError } from "@/lib/auth/authorization";

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) throw new AuthorizationError("Authentication required");

  const admin = await prisma.admin.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      authVersion: true,
    },
  });
  if (!admin || admin.authVersion !== session.authVersion) {
    throw new AuthorizationError("Authentication required");
  }
  return admin;
}
