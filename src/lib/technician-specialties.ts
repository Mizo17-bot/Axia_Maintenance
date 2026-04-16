/** Codes alignés sur l’API (MongoDB / JWT). */
export const TECHNICIAN_SPECIALTY_CODES = [
  "Mecanicien",
  "Electricien",
  "Plombier",
  "Climatisation",
  "Frigoriste",
  "Soudure",
  "Hydraulique",
  "Pneumatique",
  "Automatisme",
  "Levage",
  "Instrumentation",
  "CourantsFaibles",
  "Etancheite",
  "PeintureIndustrielle",
  "Menuiserie",
  "Maconnerie",
  "InformatiqueIndustrielle",
] as const;

export type TechnicianSpecialtyCode = (typeof TECHNICIAN_SPECIALTY_CODES)[number];

export const TECHNICIAN_SPECIALTY_LABELS: Record<TechnicianSpecialtyCode, string> = {
  Mecanicien: "Mécanicien",
  Electricien: "Électricien",
  Plombier: "Plombier",
  Climatisation: "CVC / climatisation",
  Frigoriste: "Froid industriel / frigoriste",
  Soudure: "Soudure / chaudronnerie",
  Hydraulique: "Hydraulique",
  Pneumatique: "Pneumatique",
  Automatisme: "Automatisme industriel",
  Levage: "Levage (pont roulant, palan…)",
  Instrumentation: "Instrumentation & régulation",
  CourantsFaibles: "Courants faibles / VDI",
  Etancheite: "Étanchéité / toiture",
  PeintureIndustrielle: "Peinture / sols industriels",
  Menuiserie: "Menuiserie / fermetures",
  Maconnerie: "Maçonnerie / gros œuvre",
  InformatiqueIndustrielle: "Informatique industrielle",
};

export type SpecialtyCategory = {
  id: string;
  title: string;
  subtitle: string;
  accentClass: string;
  codes: readonly TechnicianSpecialtyCode[];
};

/** Regroupement pour l’UI (chaque code n’apparaît qu’une fois). */
export const TECHNICIAN_SPECIALTY_CATEGORIES: readonly SpecialtyCategory[] = [
  {
    id: "mecanique-fluides",
    title: "Mécanique & fluides techniques",
    subtitle: "Machines, hydraulique, pneumatique, levage, soudure",
    accentClass: "border-l-teal-500/90 bg-teal-500/[0.06] dark:border-l-teal-400/80 dark:bg-teal-950/25",
    codes: ["Mecanicien", "Hydraulique", "Pneumatique", "Levage", "Soudure"],
  },
  {
    id: "electricite-automate",
    title: "Électricité, automate & numérique",
    subtitle: "Courant fort / faible, API, mesure, IT terrain",
    accentClass: "border-l-violet-500/90 bg-violet-500/[0.06] dark:border-l-violet-400/80 dark:bg-violet-950/25",
    codes: [
      "Electricien",
      "CourantsFaibles",
      "Automatisme",
      "Instrumentation",
      "InformatiqueIndustrielle",
    ],
  },
  {
    id: "cvc-enveloppe",
    title: "Fluides bâtiment & enveloppe",
    subtitle: "Plomberie, CVC, froid, étanchéité",
    accentClass: "border-l-sky-500/90 bg-sky-500/[0.06] dark:border-l-sky-400/80 dark:bg-sky-950/25",
    codes: ["Plombier", "Climatisation", "Frigoriste", "Etancheite"],
  },
  {
    id: "second-oeuvre",
    title: "Second œuvre & finitions",
    subtitle: "Menuiserie, maçonnerie légère, peinture industrielle",
    accentClass: "border-l-amber-500/90 bg-amber-500/[0.06] dark:border-l-amber-400/80 dark:bg-amber-950/20",
    codes: ["Menuiserie", "Maconnerie", "PeintureIndustrielle"],
  },
] as const;

export function labelForSpecialty(code: string): string {
  if (code in TECHNICIAN_SPECIALTY_LABELS) {
    return TECHNICIAN_SPECIALTY_LABELS[code as TechnicianSpecialtyCode];
  }
  return code;
}
