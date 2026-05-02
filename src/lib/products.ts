// Indian product dataset + OpenFoodFacts integration

export interface Product {
  barcode: string;
  name: string;
  brand: string;
  category: string;
  ingredients: string;
  labels: string;
  certifications: string[];
  country: string;
  source: "openfoodfacts" | "india_dataset" | "gs1";
}

export const INDIA_PRODUCTS: Product[] = [
  {
    barcode: "8901058000016",
    name: "Parle-G Original Glucose Biscuits",
    brand: "Parle",
    category: "Snacks · Biscuits",
    ingredients: "Wheat Flour, Sugar, Edible Vegetable Oil (Palm Oil), Invert Syrup, Milk Solids, Salt, Raising Agents, Artificial Flavours",
    labels: "Natural, Trusted Quality",
    certifications: ["FSSAI"],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "8901063012165",
    name: "Britannia Marie Gold",
    brand: "Britannia",
    category: "Snacks · Biscuits",
    ingredients: "Wheat Flour, Sugar, Edible Vegetable Oil (Palm Oil), Invert Syrup, Milk Solids, Salt, Raising Agents",
    labels: "Light & Crisp, Wholesome",
    certifications: ["FSSAI", "ISI"],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "8904109400015",
    name: "Patanjali Aloe Vera Gel",
    brand: "Patanjali",
    category: "Cosmetics · Skincare",
    ingredients: "Aloe Vera Extract, Glycerin, Carbomer, Sodium Benzoate, Parabens, Fragrance",
    labels: "Natural, Herbal, Chemical Free, Ayurvedic",
    certifications: ["AGMARK"],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "8901725132255",
    name: "Aashirvaad Select Atta",
    brand: "Aashirvaad",
    category: "Staples · Flour",
    ingredients: "100% Whole Wheat",
    labels: "Natural, High Protein, High Fiber",
    certifications: ["FSSAI", "AGMARK"],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "8901491100013",
    name: "Tata Salt",
    brand: "Tata Salt",
    category: "Staples · Salt",
    ingredients: "Iodised Salt, Iodine",
    labels: "Iodised, Vacuum Evaporated",
    certifications: ["FSSAI", "ISI", "AGMARK"],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "8901138513016",
    name: "Himalaya Neem Face Wash",
    brand: "Himalaya",
    category: "Cosmetics · Skincare",
    ingredients: "Neem Extract, Turmeric, Sodium Lauryl Sulphate, Parabens, Fragrance, Water",
    labels: "Natural, Herbal, Cruelty Free",
    certifications: [],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "8901207002816",
    name: "Dabur Honey",
    brand: "Dabur",
    category: "Food · Honey",
    ingredients: "100% Pure Honey",
    labels: "Natural, Pure, World No.1",
    certifications: ["FSSAI", "AGMARK"],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "8901725100018",
    name: "ITC Sunfeast Dark Fantasy",
    brand: "ITC",
    category: "Snacks · Biscuits",
    ingredients: "Wheat Flour, Sugar, Palm Oil, Cocoa Solids, Hydrogenated Vegetable Oil, Artificial Flavours, Sodium Benzoate, Emulsifiers",
    labels: "Indulgent, Premium",
    certifications: ["FSSAI"],
    country: "India",
    source: "india_dataset",
  },
  {
    barcode: "737628064502",
    name: "Organic Choco Bar",
    brand: "EcoVerify Sample",
    category: "Snacks · Chocolate",
    ingredients: "Organic Cocoa, Sugar, Palm Oil, Milk Solids, Soy Lecithin, Natural Vanilla, Protein Blend",
    labels: "Eco Friendly, Organic, Fair Trade, Biodegradable Packaging, Carbon Neutral",
    certifications: ["FSSAI", "Fairtrade"],
    country: "India",
    source: "india_dataset",
  },
];

export async function lookupProduct(barcode: string): Promise<Product | null> {
  const cleaned = barcode.trim().replace(/\s/g, "");
  if (!cleaned) return null;

  // 1. India dataset first
  const local = INDIA_PRODUCTS.find((p) => p.barcode === cleaned);
  if (local) return local;

  // 2. OpenFoodFacts API
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(cleaned)}.json`);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 1 && data.product) {
        const p = data.product;
        return {
          barcode: cleaned,
          name: p.product_name || p.generic_name || "Unknown Product",
          brand: p.brands || "Unknown",
          category: p.categories || "General",
          ingredients: p.ingredients_text || "",
          labels: p.labels || "",
          certifications: (p.labels_tags || []).map((t: string) => t.replace(/^en:/, "").replace(/-/g, " ")),
          country: p.countries || "Unknown",
          source: "openfoodfacts",
        };
      }
    }
  } catch (e) {
    console.warn("OpenFoodFacts fetch failed", e);
  }

  return null;
}
