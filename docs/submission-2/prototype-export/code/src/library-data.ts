export const ALLERGEN_OPTIONS = [
  "Milk",
  "Eggs",
  "Wheat",
  "Soy",
  "Peanuts",
  "Hazelnuts",
  "Tree nuts",
  "Cashews",
  "Almonds",
  "Sesame",
] as const;

export type CustomerRecord = {
  id: string;
  name: string;
  allergens: string[];
  customRequirements: string;
  allergyInfoUnknown: boolean;
};

export type IngredientSnapshot = {
  id: string;
  name: string;
  brand: string;
  ingredientStatement: string;
  confirmedAllergens: string[];
  precautionaryStatements: string[];
  source: "simulated" | "manual";
  imageName?: string;
  imageData?: string;
};

export type IngredientRecord = IngredientSnapshot & {
  /** Display-only photo, separate from the package label. Empty string hides a sample photo. */
  displayPhoto?: string;
};

export type RecipeRecord = {
  id: string;
  name: string;
  ingredientIds: string[];
  ingredientSnapshots: IngredientSnapshot[];
  tone: string;
  displayPhoto?: string;
};

export const defaultCustomers: CustomerRecord[] = [
  {
    id: "customer-amali",
    name: "Amali (sample customer)",
    allergens: ["Hazelnuts", "Tree nuts"],
    customRequirements: "Avoid foods with tree-nut precautionary statements.",
    allergyInfoUnknown: false,
  },
  {
    id: "customer-kasun",
    name: "Kasun (sample customer)",
    allergens: ["Soy"],
    customRequirements: "",
    allergyInfoUnknown: false,
  },
];

export const defaultIngredients: IngredientRecord[] = [
  {
    id: "ingredient-chips-original",
    name: "Semi-Sweet Chocolate Chips",
    brand: "Ceylon Choice",
    ingredientStatement: "Sugar, cocoa mass, cocoa butter, milk powder.",
    confirmedAllergens: ["Milk"],
    precautionaryStatements: ["Soy"],
    source: "simulated",
  },
  {
    id: "ingredient-butter",
    name: "Unsalted Butter",
    brand: "Highland Dairy",
    ingredientStatement: "Cream, salt.",
    confirmedAllergens: ["Milk"],
    precautionaryStatements: [],
    source: "simulated",
  },
  {
    id: "ingredient-cashew",
    name: "Roasted Cashew Paste",
    brand: "Island Pantry",
    ingredientStatement: "100% roasted cashews.",
    confirmedAllergens: ["Cashews"],
    precautionaryStatements: ["Peanuts", "Almonds"],
    source: "simulated",
  },
  {
    id: "ingredient-oat",
    name: "Oat Flour",
    brand: "Golden Harvest",
    ingredientStatement: "Milled oats.",
    confirmedAllergens: ["Wheat"],
    precautionaryStatements: ["Milk"],
    source: "simulated",
  },
  {
    id: "ingredient-flour",
    name: "Plain Flour",
    brand: "Serendib Mills",
    ingredientStatement: "Wheat flour.",
    confirmedAllergens: ["Wheat"],
    precautionaryStatements: [],
    source: "manual",
  },
  {
    id: "ingredient-eggs",
    name: "Eggs",
    brand: "Local supplier",
    ingredientStatement: "Chicken eggs.",
    confirmedAllergens: ["Eggs"],
    precautionaryStatements: [],
    source: "manual",
  },
  {
    id: "ingredient-chips-new",
    name: "Dark Chocolate Chips",
    brand: "BakeWell",
    ingredientStatement: "Sugar, cocoa mass, cocoa butter, milk powder, hazelnuts.",
    confirmedAllergens: ["Milk", "Hazelnuts"],
    precautionaryStatements: ["Other tree nuts"],
    source: "simulated",
  },
  {
    id: "ingredient-margarine",
    name: "Baking Margarine",
    brand: "SunSpread",
    ingredientStatement: "Vegetable oils, emulsifier (soy lecithin), flavouring.",
    confirmedAllergens: ["Soy"],
    precautionaryStatements: ["Peanuts"],
    source: "simulated",
  },
];

const snapshot = (id: string) => {
  const ingredient = defaultIngredients.find((item) => item.id === id);
  if (!ingredient) throw new Error(`Missing default ingredient ${id}`);
  return { ...ingredient };
};

export const defaultRecipes: RecipeRecord[] = [
  {
    id: "recipe-cookies",
    name: "Chocolate Chip Cookies",
    ingredientIds: ["ingredient-chips-original", "ingredient-flour", "ingredient-eggs"],
    ingredientSnapshots: [
      snapshot("ingredient-chips-original"),
      snapshot("ingredient-flour"),
      snapshot("ingredient-eggs"),
    ],
    tone: "amber",
  },
  {
    id: "recipe-cupcakes",
    name: "Vanilla Cupcakes",
    ingredientIds: ["ingredient-butter", "ingredient-flour", "ingredient-eggs"],
    ingredientSnapshots: [
      snapshot("ingredient-butter"),
      snapshot("ingredient-flour"),
      snapshot("ingredient-eggs"),
    ],
    tone: "pink",
  },
  {
    id: "recipe-butter-cake",
    name: "Butter Cake",
    ingredientIds: ["ingredient-butter", "ingredient-flour", "ingredient-eggs"],
    ingredientSnapshots: [
      snapshot("ingredient-butter"),
      snapshot("ingredient-flour"),
      snapshot("ingredient-eggs"),
    ],
    tone: "yellow",
  },
  {
    id: "recipe-brownies",
    name: "Chocolate Brownies",
    ingredientIds: ["ingredient-flour", "ingredient-eggs", "ingredient-chips-original"],
    ingredientSnapshots: [
      snapshot("ingredient-flour"),
      snapshot("ingredient-eggs"),
      snapshot("ingredient-chips-original"),
    ],
    tone: "cocoa",
  },
  {
    id: "recipe-oat-cookies",
    name: "Oat Cookies",
    ingredientIds: ["ingredient-oat", "ingredient-butter", "ingredient-eggs"],
    ingredientSnapshots: [
      snapshot("ingredient-oat"),
      snapshot("ingredient-butter"),
      snapshot("ingredient-eggs"),
    ],
    tone: "oat",
  },
];
