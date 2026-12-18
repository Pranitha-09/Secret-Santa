"use client";

import { useState } from "react";
import { Gift, Sparkles } from "lucide-react";

export function GiftRevealAnimation() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className={`gift-reveal-stage ${revealed ? "is-open" : ""}`}>
          <div className="gift-reveal-gift" aria-label="A wrapped burgundy Secret Santa gift" role="img">
            <span className="gift-reveal-lid" />
            <span className="gift-reveal-bow" />
            <span className="gift-reveal-ribbon" />
          </div>
          <div className="gift-reveal-sparks" aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => (
              <span key={index} style={{ "--spark-index": index } as React.CSSProperties} />
            ))}
          </div>
          {!revealed && (
            <button type="button" onClick={() => setRevealed(true)} className="gift-reveal-button">
              <Sparkles size={16} aria-hidden="true" />
              Reveal My Person
            </button>
          )}
          {revealed && (
            <div className="gift-reveal-result" role="status">
              <Gift className="mx-auto text-[#D5B77C]" aria-hidden="true" />
              <p className="mt-5 text-sm leading-7 text-[#FFF9F0]/68">
                Demo reveal complete. The real recipient will appear here only after secure authentication and assignment generation.
              </p>
              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#D5B77C]">
                Demo state — no recipient assigned
              </p>
            </div>
          )}
    </div>
  );
}
