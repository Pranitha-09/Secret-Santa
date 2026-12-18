"use client";

export function Snowfall({ count = 18 }: { count?: number }) {
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className="snowflake"
          style={{
            left: `${(index * 37) % 100}%`,
            animationDuration: `${12 + (index % 7) * 2}s`,
            animationDelay: `${-((index * 3) % 18)}s`,
          }}
        />
      ))}
    </div>
  );
}
