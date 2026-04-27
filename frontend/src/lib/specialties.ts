// Hand-curated specialty list. Each maps to a Europe PMC query string
// designed to surface clinically-relevant open-access papers in that field.

export interface Specialty {
  id: string;
  label: string;
  emoji: string;
  query: string;
}

export const SPECIALTIES: Specialty[] = [
  { id: "internal_medicine", label: "Internal Medicine", emoji: "🩺", query: "internal medicine OR general medicine" },
  { id: "cardiology", label: "Cardiology", emoji: "❤️", query: "cardiology OR cardiovascular" },
  { id: "endocrinology", label: "Endocrinology", emoji: "🧬", query: "endocrinology OR diabetes OR thyroid" },
  { id: "oncology", label: "Oncology", emoji: "🎗️", query: "oncology OR cancer therapy" },
  { id: "neurology", label: "Neurology", emoji: "🧠", query: "neurology OR stroke OR neurodegeneration" },
  { id: "psychiatry", label: "Psychiatry", emoji: "💭", query: "psychiatry OR depression OR anxiety" },
  { id: "pediatrics", label: "Pediatrics", emoji: "👶", query: "pediatrics OR paediatric" },
  { id: "obgyn", label: "Obstetrics & Gynecology", emoji: "🤰", query: "obstetrics OR gynecology OR pregnancy" },
  { id: "surgery", label: "Surgery", emoji: "🔪", query: "surgery OR surgical outcomes" },
  { id: "orthopedics", label: "Orthopedics", emoji: "🦴", query: "orthopedics OR orthopaedic" },
  { id: "dermatology", label: "Dermatology", emoji: "🧴", query: "dermatology OR skin disease" },
  { id: "ophthalmology", label: "Ophthalmology", emoji: "👁️", query: "ophthalmology OR retinal" },
  { id: "ent", label: "ENT / Otolaryngology", emoji: "👂", query: "otolaryngology OR otorhinolaryngology" },
  { id: "urology", label: "Urology", emoji: "🚹", query: "urology OR urinary tract" },
  { id: "nephrology", label: "Nephrology", emoji: "🫘", query: "nephrology OR kidney disease" },
  { id: "gastro", label: "Gastroenterology", emoji: "🩸", query: "gastroenterology OR hepatology" },
  { id: "pulmonology", label: "Pulmonology", emoji: "🫁", query: "pulmonology OR respiratory medicine" },
  { id: "infectious", label: "Infectious Disease", emoji: "🦠", query: "infectious disease OR antimicrobial" },
  { id: "rheumatology", label: "Rheumatology", emoji: "🦵", query: "rheumatology OR autoimmune" },
  { id: "hematology", label: "Hematology", emoji: "🩹", query: "hematology OR haematology" },
  { id: "anesthesiology", label: "Anesthesiology", emoji: "💉", query: "anesthesiology OR anaesthesia" },
  { id: "emergency", label: "Emergency Medicine", emoji: "🚑", query: "emergency medicine OR resuscitation" },
  { id: "family", label: "Family Medicine", emoji: "👨‍⚕️", query: "family medicine OR primary care" },
  { id: "radiology", label: "Radiology", emoji: "🩻", query: "radiology OR medical imaging" },
  { id: "geriatrics", label: "Geriatrics", emoji: "👴", query: "geriatrics OR elderly care" },
];

export const CAREER_STAGES = [
  { id: "student", label: "Medical Student" },
  { id: "resident", label: "Resident" },
  { id: "fellow", label: "Fellow" },
  { id: "attending", label: "Attending" },
  { id: "np_pa", label: "NP / PA" },
  { id: "researcher", label: "Researcher" },
  { id: "other", label: "Other" },
] as const;

export type CareerStage = (typeof CAREER_STAGES)[number]["id"];

export function findSpecialty(id: string | null | undefined): Specialty | undefined {
  if (!id) return undefined;
  return SPECIALTIES.find((s) => s.id === id);
}
