"use client";

export function TwinklingLights({ count = 10 }: { count?: number }) {
  return (
    <div className="twinkling-lights" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          style={{
            left: `${4 + ((index * 29) % 92)}%`,
            top: `${10 + ((index * 17) % 70)}%`,
            animationDelay: `${-(index % 5) * 0.55}s`,
          }}
        />
      ))}
    </div>
  );
}
