"use client";

export function FloatingGift({
  className = "",
  tone = "wine",
}: {
  className?: string;
  tone?: "wine" | "gold";
}) {
  return (
    <div className={`floating-gift floating-gift-${tone} ${className}`} aria-hidden="true">
      <span className="floating-gift-lid" />
      <span className="floating-gift-ribbon" />
    </div>
  );
}
