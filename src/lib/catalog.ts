export type CategoryKey = "SKINCARE" | "MAKEUP" | "TOOLS" | "HAIRCARE";

type Group = { label: string; types: string[] };

export const CATALOG: Record<CategoryKey, { label: string; groups: Group[] }> = {
  SKINCARE: {
    label: "Skincare",
    groups: [
      { label: "Face care", types: ["Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Mask", "Cream", "Skincare"] },
      { label: "Hair care", types: ["Shampoo", "Conditioner", "Hair Oil", "Hair Mask"] },
      { label: "Body care", types: ["Body Lotion", "Body Wash", "Body Scrub", "Hand Cream", "Lotion", "Scrub", "Oil"] },
    ],
  },
  MAKEUP: {
    label: "Makeup",
    groups: [
      { label: "Face", types: ["Foundation", "Concealer", "Blush", "Powder"] },
      { label: "Lips", types: ["Lipstick", "Lip gloss"] },
      { label: "Eyes", types: ["Mascara", "Eyeliner", "Eyeshadow", "Brow"] },
    ],
  },
  TOOLS: {
    label: "Tools",
    groups: [{ label: "Tools", types: ["Sponge", "Brushes"] }],
  },
    HAIRCARE: {
    label: "Haircare",
    groups: [{ label: "Hair care", types: ["Shampoo", "Conditioner", "Hair Oil", "Hair Mask"] }],
  },
};

// Groups the types that actually exist in the DB; unknown ones go to "Other"
export function groupTypes(category: CategoryKey, present: string[]) {
  const set = new Set(present);
  const used = new Set<string>();

  const groups = CATALOG[category].groups
    .map((g) => {
      const types = g.types.filter((t) => set.has(t));
      types.forEach((t) => used.add(t));
      return { label: g.label, types };
    })
    .filter((g) => g.types.length > 0);

  const other = present.filter((t) => !used.has(t));
  if (other.length > 0) groups.push({ label: "Other", types: other });

  return groups;
}
// "Hair care" is a group inside Skincare, so its shop link is a category + type filter.
const HAIR_TYPES = CATALOG.SKINCARE.groups.find((g) => g.label === "Hair care")?.types ?? [];
export const HAIRCARE_HREF = `/shop?${new URLSearchParams([
  ["category", "skincare"],
  ...HAIR_TYPES.map((t) => ["type", t] as [string, string]),
]).toString()}`;
