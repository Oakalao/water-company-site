/** 18.9 литрийн усны савны дүрс (чимэглэл). accent зөвхөн энд, текстэд биш. */
export function BottleIllustration({ className = "" }: { className?: string }) {
  const outline =
    "M70 24H90V44C90 56 146 60 146 92V244C146 260 134 272 118 272H42C26 272 14 260 14 244V92C14 60 70 56 70 44Z";

  return (
    <svg
      viewBox="0 0 160 280"
      role="img"
      aria-label="18.9 литрийн ундны усны сав"
      className={className}
    >
      <defs>
        <clipPath id="bottle-inside">
          <path d={outline} />
        </clipPath>
      </defs>

      {/* Савны бие */}
      <path d={outline} fill="var(--color-white)" fillOpacity="0.85" />
      {/* Доторх ус */}
      <g clipPath="url(#bottle-inside)">
        <rect x="0" y="104" width="160" height="180" fill="var(--color-accent)" fillOpacity="0.7" />
        <path d="M0 104H160" stroke="var(--color-white)" strokeWidth="3" />
      </g>
      {/* Атгах хонхорууд */}
      <path d="M22 150C60 160 100 160 138 150M22 200C60 210 100 210 138 200" fill="none" stroke="var(--color-ink)" strokeOpacity="0.35" strokeWidth="2.5" />
      {/* Хүрээ */}
      <path d={outline} fill="none" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
      {/* Таг */}
      <rect x="62" y="6" width="36" height="20" rx="5" fill="var(--color-primary-dark)" stroke="var(--color-ink)" strokeWidth="3" />
      {/* Шошго */}
      <rect x="40" y="226" width="80" height="30" rx="6" fill="var(--color-white)" stroke="var(--color-ink)" strokeWidth="2" />
      <text
        x="80"
        y="247"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontSize="16"
        fontWeight="600"
        fill="var(--color-ink)"
      >
        18.9 л
      </text>
    </svg>
  );
}
