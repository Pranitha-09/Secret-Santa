"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, Settings2, Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";

export function ChristmasSoundController() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [volume, setVolume] = useState(0.35);
  const contextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicNodesRef = useRef<OscillatorNode[]>([]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const savedVolume = Number(localStorage.getItem("santa-volume"));
      if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 1) {
        setVolume(savedVolume);
      }
      setMusicEnabled(localStorage.getItem("santa-music") !== "off");
      setEffectsEnabled(localStorage.getItem("santa-effects") !== "off");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (masterGainRef.current && contextRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        enabled ? volume * 0.12 : 0,
        contextRef.current.currentTime,
        0.08,
      );
    }
  }, [enabled, volume]);

  function stopSound() {
    musicNodesRef.current.forEach((node) => {
      try {
        node.stop();
      } catch {}
    });
    musicNodesRef.current = [];
    contextRef.current?.close();
    contextRef.current = null;
    masterGainRef.current = null;
  }

  function startSound() {
    if (contextRef.current) return;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = enabled ? volume * 0.12 : 0;
    master.connect(context.destination);
    contextRef.current = context;
    masterGainRef.current = master;

    if (musicEnabled) {
      [196, 246.94, 293.66].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const voiceGain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        voiceGain.gain.value = index === 0 ? 0.32 : 0.16;
        oscillator.connect(voiceGain);
        voiceGain.connect(master);
        oscillator.start();
        musicNodesRef.current.push(oscillator);
      });
    }
  }

  function playBell() {
    if (!effectsEnabled || !enabled || !contextRef.current || !masterGainRef.current) return;
    const context = contextRef.current;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1320, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.6);
    oscillator.connect(gain);
    gain.connect(masterGainRef.current);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.62);
  }

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && contextRef.current?.state === "running") {
        contextRef.current.suspend();
      } else if (!document.hidden && enabled && contextRef.current?.state === "suspended") {
        contextRef.current.resume();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [enabled]);

  useEffect(() => {
    localStorage.setItem("santa-volume", String(volume));
  }, [volume]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[70]">
      {panelOpen && (
        <div className="mb-3 w-[240px] rounded-sm border border-[#D5B77C]/35 bg-[#421522]/96 p-4 text-[#FFF9F0] shadow-2xl backdrop-blur-md">
          <label className="flex items-center gap-3 text-xs">
            <Volume2 size={15} className="text-[#D5B77C]" />
            Volume
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              className="min-w-0 flex-1 accent-[#D5B77C]"
            />
          </label>
          <label className="mt-4 flex items-center justify-between text-xs">
            <span className="flex items-center gap-2"><Music2 size={15} />Music</span>
            <input
              type="checkbox"
              checked={musicEnabled}
              onChange={(event) => {
                setMusicEnabled(event.target.checked);
                localStorage.setItem("santa-music", event.target.checked ? "on" : "off");
                if (enabled) {
                  stopSound();
                  setEnabled(false);
                }
              }}
              className="h-4 w-4 accent-[#D5B77C]"
            />
          </label>
          <label className="mt-3 flex items-center justify-between text-xs">
            <span>Magical effects</span>
            <input
              type="checkbox"
              checked={effectsEnabled}
              onChange={(event) => {
                setEffectsEnabled(event.target.checked);
                localStorage.setItem("santa-effects", event.target.checked ? "on" : "off");
              }}
              className="h-4 w-4 accent-[#D5B77C]"
            />
          </label>
        </div>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setPanelOpen((value) => !value)}
          aria-label="Open Christmas sound settings"
          className="grid h-12 w-12 place-items-center rounded-full border border-[#D5B77C]/45 bg-[#421522]/95 text-[#D5B77C] shadow-xl"
        >
          <Settings2 size={17} />
        </button>
        <button
          type="button"
          onClick={() => {
            const next = !enabled;
            setEnabled(next);
            if (next) {
              startSound();
              window.setTimeout(playBell, 180);
            } else {
              stopSound();
            }
          }}
          aria-label={enabled ? "Mute Christmas ambience" : "Enable Christmas ambience"}
          aria-pressed={enabled}
          className="grid h-12 w-12 place-items-center rounded-full border border-[#D5B77C]/45 bg-[#421522]/95 text-[#D5B77C] shadow-xl"
        >
          {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>
    </div>
  );
}

export function SoundToggle() {
  return <ChristmasSoundController />;
}
