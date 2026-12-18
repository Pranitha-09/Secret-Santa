export function GiftArtwork({ compact = false }: { compact?: boolean }) {
  return (
    <div className="gift-art" aria-label="Elegant wrapped Christmas gifts" role="img" style={compact ? { height: 320, transform: "scale(.72)", transformOrigin: "center" } : undefined}>
      <span className="pine-branch absolute left-[-8%] top-[11%] rotate-[-10deg]" />
      <span className="ornament-gold absolute left-[14%] top-[4%] h-5 w-5" />
      <span className="ornament-gold absolute right-[18%] top-[10%] h-3 w-3" />
      <span className="ornament-gold absolute right-[8%] top-[28%] h-7 w-7" />
      <div className="gift-box gift-wine float-gently left-[8%] bottom-[8%] h-[230px] w-[230px] rotate-[-3deg] sm:h-[280px] sm:w-[280px]"><span className="gift-ribbon" /></div>
      <div className="gift-box gift-ivory float-gently right-[2%] bottom-[4%] h-[180px] w-[220px] rotate-[4deg] sm:h-[210px] sm:w-[270px]"><span className="gift-ribbon" /></div>
      <div className="gift-box gift-gold right-[24%] bottom-[48%] h-[120px] w-[120px] rotate-[2deg] sm:h-[150px] sm:w-[150px]"><span className="gift-ribbon" /></div>
    </div>
  );
}
