import { Snowfall } from "@/components/shared/snowfall";
import { TwinklingLights } from "@/components/shared/twinkling-lights";

export function ChristmasBackground({
  variant = "burgundy",
  atmosphere = false,
  snow = false,
  particles = false,
}: {
  variant?: "burgundy" | "cream" | "forest";
  atmosphere?: boolean;
  snow?: boolean;
  particles?: boolean;
}) {
  const colors = {
    burgundy: "velvet",
    cream: "paper",
    forest: "bg-[#142D27]",
  };

  return (
    <div className={`absolute inset-0 -z-10 overflow-hidden ${colors[variant]}`} aria-hidden="true">
      {atmosphere && (
        <>
          {snow && <Snowfall count={8} />}
          <TwinklingLights count={8} />
          {particles && (
            <div className="gold-particles">
              {Array.from({ length: 6 }, (_, index) => (
                <span key={index} style={{ "--particle-index": index } as React.CSSProperties} />
              ))}
            </div>
          )}
        </>
      )}
      {variant === "burgundy" && (
        <>
          <div className="pine-decoration pine-decoration-left" />
          <div className="pine-decoration pine-decoration-right" />
        </>
      )}
    </div>
  );
}
