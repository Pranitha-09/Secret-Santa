import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FestiveButton({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        secondary
          ? "festive-button festive-button-secondary"
          : "festive-button festive-button-primary"
      }
    >
      <span>{children}</span>
      <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}
