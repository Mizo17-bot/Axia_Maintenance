import { IconHomeRepair, IconIndustrialMaintenance } from "@/components/icons/ServiceMarks";
import { cardInfo, cn } from "@/lib/ui/interactive";

export function HomeServiceLogos() {
  return (
    <div className="flex flex-wrap items-stretch justify-center gap-4 sm:gap-6">
      <div className={cn(cardInfo, "w-[140px]")}>
        <IconIndustrialMaintenance className="text-[var(--axia-primary)]" size={52} />
        <span className="text-center text-[11px] font-bold uppercase leading-tight tracking-wide text-[var(--axia-ink)]">
          Maintenance
        </span>
        <span className="text-center text-[10px] leading-snug text-[var(--axia-muted)]">
          Équipements &amp; atelier
        </span>
      </div>
      <div className={cn(cardInfo, "w-[140px]")}>
        <IconHomeRepair className="text-[var(--axia-primary)]" size={52} />
        <span className="text-center text-[11px] font-bold uppercase leading-tight tracking-wide text-[var(--axia-ink)]">
          Réparation
        </span>
        <span className="text-center text-[10px] leading-snug text-[var(--axia-muted)]">
          Chez vous / sur site client
        </span>
      </div>
    </div>
  );
}
