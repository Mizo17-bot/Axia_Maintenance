"use client";

import { cn, inputField } from "@/lib/ui/interactive";
import {
  TECHNICIAN_SPECIALTY_CATEGORIES,
  TECHNICIAN_SPECIALTY_CODES,
  TECHNICIAN_SPECIALTY_LABELS,
  labelForSpecialty,
  type TechnicianSpecialtyCode,
} from "@/lib/technician-specialties";

export type SpecialtyOption = { code: string; label: string };

type Props = {
  id: string;
  value: string;
  onChange: (code: string) => void;
  required?: boolean;
  className?: string;
  options?: SpecialtyOption[];
};

export function SpecialtySingleSelect({
  id,
  value,
  onChange,
  required,
  className,
  options,
}: Props) {
  const normalized = options?.filter((x) => x.code.trim().length > 0) ?? [];
  const hasDynamic = normalized.length > 0;
  const optionMap = new Map(normalized.map((x) => [x.code, x.label || labelForSpecialty(x.code)]));

  const fallbackByCategory = TECHNICIAN_SPECIALTY_CATEGORIES;
  const dynamicByCategory = hasDynamic
    ? [
        {
          id: "dyn-specialties",
          title: "Domaines",
          subtitle: "",
          accentClass: "",
          codes: normalized.map((x) => x.code as TechnicianSpecialtyCode),
        },
      ]
    : fallbackByCategory;

  const availableCodes = hasDynamic ? normalized.map((x) => x.code) : TECHNICIAN_SPECIALTY_CODES;

  return (
    <select
      id={id}
      value={value}
      required={required}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputField, "cursor-pointer", className)}
    >
      <option value="">— Choisir un domaine —</option>
      {dynamicByCategory.map((cat) => (
        <optgroup key={cat.id} label={cat.title}>
          {cat.codes.filter((code) => availableCodes.includes(code)).map((code) => (
            <option key={code} value={code}>
              {optionMap.get(code) ?? TECHNICIAN_SPECIALTY_LABELS[code as TechnicianSpecialtyCode]}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
