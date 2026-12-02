import type { ProductCategory } from "@/lib/constants";

/** Зураггүй бүтээгдэхүүнд ангиллын энгийн дүрс (чимэглэл, aria-hidden). Усны дусал хэрэглэхгүй. */
export function ProductArt({ category, label }: { category: ProductCategory; label?: string }) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" className="h-full w-full">
      {category === "water" ? <WaterArt label={label} /> : null}
      {category === "purifier" ? <PurifierArt /> : null}
      {category === "filter" ? <FilterArt /> : null}
    </svg>
  );
}

const stroke = { stroke: "var(--color-ink)", strokeWidth: 2.5, strokeLinejoin: "round" as const };

function WaterArt({ label }: { label?: string }) {
  return (
    <g>
      <path d="M92 22H108V34C108 40 136 42 136 58V122C136 130 130 134 122 134H78C70 134 64 130 64 122V58C64 42 92 40 92 34Z" fill="var(--color-accent)" fillOpacity="0.35" {...stroke} />
      <rect x="88" y="12" width="24" height="12" rx="3" fill="var(--color-primary-dark)" {...stroke} />
      {label ? (
        <>
          <rect x="74" y="92" width="52" height="22" rx="4" fill="var(--color-white)" {...stroke} strokeWidth={1.5} />
          <text x="100" y="108" textAnchor="middle" fontSize="12" fontWeight="600" fontFamily="var(--font-display)" fill="var(--color-ink)">
            {label}
          </text>
        </>
      ) : null}
    </g>
  );
}

function PurifierArt() {
  return (
    <g>
      <rect x="40" y="30" width="120" height="16" rx="4" fill="var(--color-white)" {...stroke} />
      {[56, 88, 120].map((x) => (
        <g key={x}>
          <rect x={x} y="46" width="24" height="78" rx="6" fill="var(--color-accent)" fillOpacity="0.35" {...stroke} />
          <path d={`M${x} 60H${x + 24}M${x} 110H${x + 24}`} {...stroke} strokeWidth={1.5} />
        </g>
      ))}
      <path d="M160 38H176V20" fill="none" {...stroke} />
    </g>
  );
}

function FilterArt() {
  return (
    <g>
      <rect x="78" y="22" width="44" height="110" rx="10" fill="var(--color-white)" {...stroke} />
      <rect x="86" y="36" width="28" height="82" rx="4" fill="var(--color-accent)" fillOpacity="0.35" {...stroke} strokeWidth={1.5} />
      <path d="M86 50H114M86 64H114M86 78H114M86 92H114M86 106H114" stroke="var(--color-ink)" strokeOpacity="0.4" strokeWidth="1.5" />
      <rect x="92" y="12" width="16" height="10" rx="2" fill="var(--color-primary-dark)" {...stroke} />
    </g>
  );
}
