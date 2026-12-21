// The fictional form used in the demo. Shared by the browser and the server,
// so the AI and the interface always agree on field ids and allowed values.

export type FieldKind = "text" | "date" | "number" | "select" | "email";

export interface FieldDef {
  id: string;
  label: string;
  hint?: string;
  kind: FieldKind;
  options?: { value: string; label: string }[];
}

export const FORM_TITLE = "Housing Support Application";
export const FORM_AGENCY = "Riverbend City Housing Office (fictional)";

export const FIELDS: FieldDef[] = [
  { id: "full_name", label: "Full name", kind: "text" },
  { id: "date_of_birth", label: "Date of birth", kind: "date" },
  {
    id: "marital_status",
    label: "Legal marital status",
    kind: "select",
    options: [
      { value: "single", label: "Single" },
      { value: "married", label: "Married" },
      { value: "civil_partnership", label: "Civil partnership" },
      { value: "separated", label: "Separated" },
      { value: "divorced", label: "Divorced" },
      { value: "widowed", label: "Widowed" },
    ],
  },
  {
    id: "household_size",
    label: "People living in your home",
    hint: "Including you",
    kind: "number",
  },
  { id: "children_under_18", label: "Children under 18 in your home", kind: "number" },
  {
    id: "employment_status",
    label: "Employment status",
    kind: "select",
    options: [
      { value: "employed_full_time", label: "Employed, full time" },
      { value: "employed_part_time", label: "Employed, part time" },
      { value: "self_employed", label: "Self-employed" },
      { value: "unemployed", label: "Unemployed" },
      { value: "student", label: "Student" },
      { value: "retired", label: "Retired" },
    ],
  },
  {
    id: "monthly_net_income",
    label: "Monthly income after tax",
    hint: "Your own income, per month",
    kind: "number",
  },
  {
    id: "housing_status",
    label: "Current housing",
    kind: "select",
    options: [
      { value: "renting", label: "Renting" },
      { value: "owner", label: "Owner" },
      { value: "living_with_family", label: "Living with family or friends" },
      { value: "temporary_shelter", label: "Temporary shelter" },
      { value: "no_fixed_address", label: "No fixed address" },
    ],
  },
  { id: "monthly_rent", label: "Monthly rent", hint: "0 if you pay no rent", kind: "number" },
  { id: "email", label: "Email address", kind: "email" },
];

export const FIELD_IDS = FIELDS.map((f) => f.id);

export function optionLabel(field: FieldDef, value: string): string {
  return field.options?.find((o) => o.value === value)?.label ?? value;
}
