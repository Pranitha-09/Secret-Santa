"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { usePathname } from "next/navigation";

export function ChristmasAtmosphere() {
  const pathname = usePathname();
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const isLandingPage = pathname === "/";

  useEffect(() => {
    const updateVisibility = () => setHidden(document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = paused ? "paused" : "running";
  }, [paused]);

  if (pathname.startsWith("/admin")) return null;

  const isPaused = paused || hidden;

  return (
    <>
      <div className={`christmas-atmosphere ${isPaused ? "motion-paused" : ""}`} aria-hidden="true">
        {!isLandingPage && <div className="enchanted-moon" />}
        <div className="golden-stars">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} style={{ "--star-index": index } as React.CSSProperties} />
          ))}
        </div>
        <div className="atmosphere-snow">
          {Array.from({ length: 8 }, (_, index) => (
            <span
              key={index}
              style={{
                left: `${(index * 31) % 100}%`,
                animationDuration: `${11 + (index % 6) * 2}s`,
                animationDelay: `${-((index * 2) % 12)}s`,
              }}
            />
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? "Resume decorative motion" : "Pause decorative motion"}
        aria-pressed={paused}
        className="fixed bottom-5 left-5 z-[70] grid h-12 w-12 place-items-center rounded-full border border-[#D8BD88]/45 bg-[#650D18]/90 text-[#D8BD88] shadow-[0_12px_30px_rgba(33,23,25,.22)] backdrop-blur-md transition-transform active:scale-95"
      >
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </>
  );
}
