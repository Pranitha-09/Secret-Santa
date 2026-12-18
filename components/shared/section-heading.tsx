export function SectionHeading({ eyebrow, title, inverted = false }: { eyebrow: string; title: string; inverted?: boolean }) {
  return (
    <header className="max-w-[760px]">
      <p className={`label ${inverted ? "text-[#D5B77C]" : "text-[#762D39]"}`}>{eyebrow}</p>
      <h2 className={`font-editorial mt-5 text-balance text-[44px] leading-[1.02] tracking-[-0.035em] sm:text-[58px] ${inverted ? "text-[#FFF9F0]" : "text-[#421522]"}`}>{title}</h2>
    </header>
  );
}
