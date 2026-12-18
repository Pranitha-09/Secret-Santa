import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/authorization";
import { AuthorizationError } from "@/lib/auth/authorization";
import { AdminNav } from "@/components/admin/admin-nav";

export const instant = false;

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthorizationError) redirect("/admin/login");
    throw error;
  }
  return (
    <>
      <AdminNav />
      <Suspense fallback={<main className="min-h-screen bg-[#F4EADF] pt-28" />}>{children}</Suspense>
    </>
  );
}
