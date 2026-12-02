/**
 * 18.9 литрийн усны савны дүрс (чимэглэл).
 * Савны бие хагас тунгалаг: ард байгаа hero-ийн ус савны дундуур харагдана,
 * тиймээс доторх усны түвшин гадна талын усны шугамтай үргэлж яг таарна
 * (усны өгсөх анимацийн үеэр ч). accent зөвхөн энд, текстэд биш.
 */
export function BottleIllustration({ className = "" }: { className?: string }) {
  const outline =
    "M70 24H90V44C90 56 146 60 146 92V244C146 260 134 272 118 272H42C26 272 14 260 14 244V92C14 60 70 56 70 44Z";

  return (
    <svg viewBox="0 0 160 280" role="img" aria-label="18.9 литрийн ундны усны сав" className={className}>
      {/* Хагас тунгалаг хуванцар бие */}
      <path d={outline} fill="var(--color-accent)" fillOpacity="0.28" />
      {/* Атгах хонхорууд */}
      <path
        d="M22 150C60 160 100 160 138 150M22 200C60 210 100 210 138 200"
        fill="none"
        stroke="var(--color-ink)"
        strokeOpacity="0.35"
        strokeWidth="2.5"
      />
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
