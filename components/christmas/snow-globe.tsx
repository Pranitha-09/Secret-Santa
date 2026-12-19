"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

function GlobeFallback({ loading = false }: { loading?: boolean }) {
  return (
    <div
      className={`snow-globe-fallback ${loading ? "is-loading" : ""}`}
      role="img"
      aria-label={
        loading
          ? "Loading the interactive Christmas snow globe"
          : "A miniature snowy village inside a Christmas snow globe"
      }
    >
      <div className="fallback-glass">
        <span className="fallback-village fallback-house">
          <span className="fallback-roof" />
          <span className="fallback-window fallback-window-one" />
          <span className="fallback-window fallback-window-two" />
        </span>
        <span className="fallback-village fallback-tree fallback-tree-one" />
        <span className="fallback-village fallback-tree fallback-tree-two" />
        <span className="fallback-snowline" />
        <span className="fallback-glass-glint" />
      </div>
      <span className="fallback-globe-neck" />
      <span className="fallback-globe-base">
        <span />
      </span>
      {loading && <span className="globe-loading-label">Preparing the winter scene</span>}
    </div>
  );
}

const SnowGlobeScene = dynamic(() => import("./snow-globe-scene"), {
  ssr: false,
  loading: () => <GlobeFallback loading />,
});

export function SnowGlobe() {
  const [shakeCount, setShakeCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);

    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  return (
    <div className="snow-globe-experience">
      <div className="snow-globe-stage">
        <SnowGlobeScene
          shakeCount={shakeCount}
          reducedMotion={reducedMotion}
          fallback={<GlobeFallback />}
          aria-label="Interactive three-dimensional Christmas snow globe"
        />
      </div>
      <div className="globe-controls">
        <button
          type="button"
          className="globe-shake-button"
          disabled={reducedMotion}
          onClick={() => setShakeCount((count) => count + 1)}
        >
          {reducedMotion ? "Motion reduced" : "Shake the globe"}
        </button>
        <p>{reducedMotion ? "Drag to turn the keepsake" : "Drag to turn · tap shake to swirl the snow"}</p>
      </div>
    </div>
  );
}
