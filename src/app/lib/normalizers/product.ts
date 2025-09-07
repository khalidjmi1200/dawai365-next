import type {
  UIProduct,
  UIComposition,
  UIManufacturer,
  UIVariant,
  UIImage,
  UIOption,
} from "@/types/product"

function toImages(raw: any): UIImage[] {
  return Array.isArray(raw?.images)
    ? raw.images.map((i: any) => ({ url: i?.url ?? "", alt: i?.alt ?? null }))
    : []
}

function toOptions(raw: any): UIOption[] {
  return Array.isArray(raw?.options)
    ? raw.options.map((o: any) => ({
        id: o?.id,
        title: o?.title,
        values: Array.isArray(o?.values) ? o.values.map((v: any) => v?.value ?? v) : [],
      }))
    : []
}

function toVariants(raw: any): UIVariant[] {
  const variants = Array.isArray(raw?.variants) ? raw.variants : []
  return variants.map((v: any) => ({
    id: v?.id,
    title: v?.title,
    sku: v?.sku ?? null,
    manage_inventory: Boolean(v?.manage_inventory),
    allow_backorder: Boolean(v?.allow_backorder),
    origin_country: v?.origin_country ?? null,
    // Medusa returns selected options differently; normalize to { [optionTitle]: value }
    options: Array.isArray(v?.options)
      ? v.options.reduce((acc: Record<string, string>, o: any) => {
          const key = o?.option?.title ?? o?.title
          const val = o?.value
          if (key && typeof val === "string") acc[key] = val
          return acc
        }, {})
      : {},
    price:
      typeof v?.calculated_price?.calculated_amount === "number"
        ? v.calculated_price.calculated_amount
        : typeof v?.calculated_price?.original_amount === "number"
        ? v.calculated_price.original_amount
        : null,
    currency_code: v?.calculated_price?.currency_code ?? null,
    in_stock:
      typeof v?.inventory_quantity === "number"
        ? v.inventory_quantity > 0
        : v?.in_stock ?? null,
    mrp: typeof v?.metadata?.mrp === "number" ? v.metadata.mrp : null,
  }))
}

/**
 * Convert Medusa product (with product_extra) to UIProduct
 */
export function toUIProduct(raw: any): UIProduct {
  const pe = raw?.product_extra ?? {}

  return {
    id: raw?.id,
    title: raw?.title,
    subtitle: raw?.subtitle ?? null,
    description: raw?.description ?? null,
    handle: raw?.handle,
    type: raw?.type?.value ?? raw?.type ?? null,
    collection: raw?.collection
      ? { id: raw.collection.id, title: raw.collection.title }
      : null,
    hs_code: raw?.hs_code ?? null,
    origin_country: raw?.origin_country ?? null,
    slug: raw?.handle ?? null,

    images: toImages(raw),
    options: toOptions(raw),
    variants: toVariants(raw),

    tags: Array.isArray(raw?.tags) ? raw.tags.map((t: any) => t?.value ?? t) : [],
    thumbnail: raw?.thumbnail ?? (raw?.images?.[0]?.url ?? null),

    // Product extras (your pharma module)
    rx_required: pe?.rx_required ?? null,
    rating:
      pe?.rating && typeof pe.rating.value === "number"
        ? { value: pe.rating.value, count: pe.rating.count ?? 0 }
        : null,
    highlights: Array.isArray(pe?.highlights) ? pe.highlights : [],
    composition: Array.isArray(pe?.composition)
      ? (pe.composition as UIComposition[])
      : [],
    directions: Array.isArray(pe?.directions)
      ? pe.directions.join("\n")
      : (pe?.directions ?? null),
    warnings: Array.isArray(pe?.warnings) ? pe.warnings : [],
    interactions: Array.isArray(pe?.interactions) ? pe.interactions : [],
    side_effects: Array.isArray(pe?.side_effects) ? pe.side_effects : [],
    storage: pe?.storage ?? null,
    manufacturer: (pe?.manufacturer ?? null) as UIManufacturer | null,
    leaflet_url: pe?.leaflet_url ?? null,

    // ✅ NEW: expose suitable_for as camelCase
    suitableFor: Array.isArray(pe?.suitable_for) ? pe.suitable_for : [],

    categories: raw?.categories ?? null,
  }
}
