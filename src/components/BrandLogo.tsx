import { MarkHouseWrench } from "@/components/icons/ServiceMarks";

type BrandLogoProps = {
  className?: string;
  /** Icône seule (header compact) */
  markOnly?: boolean;
};

export function BrandLogo({ className = "", markOnly = false }: BrandLogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <MarkHouseWrench
        className="shrink-0 text-[var(--axia-primary)] transition-transform duration-300 ease-out group-hover:scale-110"
        size={markOnly ? 42 : 56}
      />
      {!markOnly && (
        <div className="text-left leading-tight transition-opacity duration-300">
          <span className="block text-xl font-bold tracking-tight text-[var(--axia-ink)] transition-colors duration-300 group-hover:text-[var(--axia-primary)] sm:text-2xl">
            Axia
          </span>
          <span className="block text-sm font-semibold uppercase tracking-[0.2em] text-[var(--axia-primary)]">
            Maintenance
          </span>
        </div>
      )}
    </div>
  );
}
