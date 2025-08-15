// // lightweight mock so Search & PDP render before wiring Medusa
// export type MockProduct = {
//   id: string
//   handle: string
//   title: string
//   subtitle?: string
//   image?: string
//   type?: string
//   tags?: string[]
//   price: number            // minor units
//   mrp?: number             // minor units (strike)
//   rxRequired?: boolean
//   pack?: string
//   variants?: { id: string; title: string }[]

//   // --- extra medical/catalog fields for PDP ---
//   brand?: string
//   manufacturer?: string
//   genericName?: string
//   form?: string
//   strength?: string
//   composition?: Array<{ api: string; strength: string }>
//   hsCode?: string
//   originCountry?: string
//   directions?: string
//   warnings?: string
//   storage?: string
//   shelfLifeMonths?: number
//   drugSchedule?: "OTC" | "H" | "H1" | "X"
//   description?: string
//   weightNet?: string // e.g., "1200 g"
//   inStock?: true
// }

// export const MOCK_PRODUCTS: MockProduct[] = [
//   {
//     id: "prod_paracetamol",
//     handle: "paracetamol-500mg-tablet",
//     title: "Paracetamol 500mg Tablet",
//     subtitle: "Fast Relief from Pain & Fever",
//     image: "/placeholder.png",
//     type: "Tablet",
//     tags: ["fever", "pain", "otc", "analgesic", "paracetamol"],
//     price: 5255,
//     mrp: 7905,
//     rxRequired: false,
//     pack: "10 Tablets",
//     variants: [
//       { id: "var_paracetamol_10", title: "10 Tablets" },
//       { id: "var_paracetamol_20", title: "20 Tablets" },
//     ],
//     // extra fields
//     brand: "Cipla",
//     manufacturer: "Cipla Ltd.",
//     genericName: "Paracetamol",
//     form: "Tablet",
//     strength: "500 mg",
//     composition: [{ api: "Paracetamol", strength: "500 mg" }],
//     hsCode: "30045010",
//     originCountry: "India",
//     directions: "Adults: 1 tablet every 4–6 hours as needed; max 4 g/day.",
//     warnings:
//       "Do not exceed stated dose. Consult a physician if symptoms persist. Avoid with severe liver disease or alcohol use.",
//     storage: "Store below 25°C, in a dry place away from sunlight.",
//     shelfLifeMonths: 24,
//     drugSchedule: "OTC",
//     description:
//       "Trusted OTC analgesic and antipyretic used for the relief of fever and mild to moderate pain such as headache, toothache, and muscle aches.",
//     weightNet: "50 g",
//   },
//   {
//     id: "prod_glutamine",
//     handle: "glutamine-1000-caps",
//     title: "Glutamine 1000 mg Capsules",
//     subtitle: "Supports recovery & muscle health",
//     image: "/placeholder.png",
//     type: "Capsule",
//     tags: ["recovery", "bcaa", "supplement"],
//     price: 4450,
//     mrp: 4850,
//     rxRequired: false,
//     pack: "60 Capsules",
//     variants: [{ id: "var_glutamine_60", title: "60 Capsules" }],
//     brand: "Muscle Core",
//     manufacturer: "Muscle Core",
//     genericName: "L-Glutamine",
//     form: "Capsule",
//     strength: "1000 mg",
//     composition: [{ api: "L-Glutamine", strength: "1000 mg" }],
//     hsCode: "21069099",
//     originCountry: "India",
//     directions: "Take 1–2 capsules post workout or as directed by a healthcare professional.",
//     warnings: "Food supplement. Not for medicinal use. Keep out of reach of children.",
//     storage: "Store in a cool, dry place.",
//     shelfLifeMonths: 18,
//     drugSchedule: "OTC",
//     description:
//       "A post-workout amino acid to support recovery and reduce muscle soreness after intense exercise.",
//     weightNet: "120 g",
//   },
// ]
