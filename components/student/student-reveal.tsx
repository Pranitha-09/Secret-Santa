"use client";

import { useState } from "react";
import { Gift, Sparkles } from "lucide-react";

export function StudentReveal({
  recipientName,
  matchingGenerated,
}: {
  recipientName: string | null;
  matchingGenerated: boolean;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className={`gift-reveal-stage ${revealed ? "is-open" : ""}`}>
      <div
        className="gift-reveal-gift"
        aria-label="Wrapped Secret Santa gift"
        role="img"
      >
        <span className="gift-reveal-lid" />
        <span className="gift-reveal-bow" />
        <span className="gift-reveal-ribbon" />
      </div>
      {recipientName && !revealed && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="gift-reveal-button"
        >
          <Sparkles size={16} aria-hidden="true" />
          Reveal My Person
        </button>
      )}
      {recipientName && revealed && (
        <div id="recipient-reveal" className="gift-reveal-result" role="status" aria-live="polite">
          <div className="gift-reveal-sparks" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} style={{ "--spark-index": index } as React.CSSProperties} />
            ))}
          </div>
          <Gift className="mx-auto text-[#D5B77C]" aria-hidden="true" />
          <p className="label mt-5 text-[#D5B77C]">You are gifting</p>
          <p className="font-editorial mt-3 text-4xl text-[#FFF9F0]">
            {recipientName}
          </p>
          <p className="mt-4 text-xs leading-6 text-[#FFF9F0]/60">
            Keep this person private and prepare a thoughtful surprise.
          </p>
        </div>
      )}
      {!recipientName && (
        <p className="mt-6 max-w-[480px] text-sm leading-7 text-[#FFF9F0]/65">
          {matchingGenerated
            ? "Your private reveal is unavailable right now. Please try again later or contact the event administrator."
            : "Your private reveal will appear after matching is generated."}
        </p>
      )}
    </div>
  );
}
