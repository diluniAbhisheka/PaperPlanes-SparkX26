
export type EquipmentUsage =
  | "Shared"
  | "Dedicated"
  | "Unknown";

export type EquipmentRecord = {
  id: string;
  name: string;
  usage: EquipmentUsage;
  allergens: string[];
  exposureKnown: boolean;
  lastCleaned: string;
  notes: string;
};

export const equipmentAllergens = [
  "Wheat",
  "Milk",
  "Eggs",
  "Soy",
  "Peanuts",
  "Tree nuts",
  "Sesame",
  "Fish",
  "Shellfish",
];

export const defaultEquipment: EquipmentRecord[] = [
  {
    id: "equipment-001",
    name: "Stand Mixer",
    usage: "Shared",
    allergens: ["Tree nuts"],
    exposureKnown: true,
    lastCleaned: "",
    notes: "",
  },
  {
    id: "equipment-002",
    name: "Mixing Bowls",
    usage: "Shared",
    allergens: ["Tree nuts"],
    exposureKnown: true,
    lastCleaned: "",
    notes: "",
  },
  {
    id: "equipment-003",
    name: "Baking Trays",
    usage: "Dedicated",
    allergens: [],
    exposureKnown: false,
    lastCleaned: "",
    notes: "",
  },
];

export const emptyEquipment: EquipmentRecord = {
  id: "",
  name: "",
  usage: "Unknown",
  allergens: [],
  exposureKnown: false,
  lastCleaned: "",
  notes: "",
};
