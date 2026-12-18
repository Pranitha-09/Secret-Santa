"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

function isProtectedPath(pathname: string) {
  return (
    ["/dashboard", "/wishlist", "/reveal"].includes(pathname) ||
    (pathname.startsWith("/admin") && pathname !== "/admin/login")
  );
}

export function ProtectedPageRefresh() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isProtectedPath(pathname)) return;

    function refreshRestoredPage(event: PageTransitionEvent) {
      if (event.persisted) router.refresh();
    }

    window.addEventListener("pageshow", refreshRestoredPage);
    return () => window.removeEventListener("pageshow", refreshRestoredPage);
  }, [pathname, router]);

  return null;
}
