export type UIRating = { value: number; count: number };

export type UIManufacturer = {
  name: string | null;
  address: string | null;
  license: string | null;
};

export type UIComposition = { api: string; strength?: string | null };

export type UIProduct = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  handle: string;
  type: string | null;
  collection: { id: string; title: string } | null;
  hs_code: string | null;
  origin_country: string | null;
  slug : string  | null;

  images: UIImage[];
  options: UIOption[];
  variants: UIVariant[];

  tags: string[];
  thumbnail: string | null;

  // NEW — metadata-backed fields
  rx_required: boolean | null;
  rating: UIRating | null;
  highlights: string[];
  composition: UIComposition[];
  directions: string | null;
  warnings: string[];
  interactions: string[];
  side_effects: string[];
  storage: string | null;
  suitableFor: string[];   // ✅ add this
  manufacturer: UIManufacturer | null;
  leaflet_url: string | null;

  categories: null | any; // keep as-is for now
};

export type UIImage = { url: string; alt: string | null };

export type UIOption = { id: string; title: string; values: string[] };

export type UIVariant = {
  id: string;
  title: string;
  sku: string | null;
  manage_inventory: boolean;
  allow_backorder: boolean;
  origin_country: string | null;
  options: Record<string, string>; // option title -> value
  price: number | null;            // to be filled via region/pricing later
  currency_code: string | null;    // to be filled via region/pricing later
  in_stock: boolean | null;        // to be filled via inventory later
  // NEW — metadata-backed MRP
  mrp: number | null;
};
