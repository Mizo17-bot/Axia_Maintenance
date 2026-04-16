import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { HomeServiceLogos } from "@/components/HomeServiceLogos";
import { btnPrimary, cn } from "@/lib/ui/interactive";

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-24">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -20%, color-mix(in srgb, var(--axia-primary) 35%, transparent), transparent 70%), radial-gradient(ellipse 60% 50% at 100% 100%, color-mix(in srgb, var(--axia-accent) 20%, transparent), transparent 55%)",
        }}
      />
      <div className="group relative flex max-w-lg flex-col items-center gap-10 text-center">
        <BrandLogo className="flex-col transition-transform duration-500 ease-out group-hover:scale-[1.02] sm:flex-row" />
        <HomeServiceLogos />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--axia-ink)] sm:text-4xl">
            Axia Maintenance
          </h1>
          <p className="mt-3 text-base text-[var(--axia-muted)]">
            Maintenance professionnelle et réparation chez vous — pilotez interventions, équipes et
            indicateurs sur une seule plateforme.
          </p>
        </div>
        <Link
          href="/login"
          className={cn(
            btnPrimary,
            "inline-flex items-center justify-center px-8 py-3 shadow-lg shadow-teal-900/15"
          )}
        >
          Connexion
        </Link>
      </div>
    </div>
  );
}
