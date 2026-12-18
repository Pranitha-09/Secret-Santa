"use client";

export function PageTransition({ children }: { children: React.ReactNode }) {
  return <main className="page-enter min-h-screen">{children}</main>;
}
