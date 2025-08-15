// src/app/lib/normalizers/product.ts
import type {
  UIProduct,
  UIImage,
  UIOption,
  UIVariant,
  UIRating,
  UIComposition,
  UIManufacturer,
} from "../../types/product";

export function normalizeProduct(p: any): UIProduct {
  const images: UIImage[] = Array.isArray(p?.images)
    ? p.images
        .sort((a: any, b: any) => (a?.rank ?? 0) - (b?.rank ?? 0))
        .map((img: any) => ({ url: img?.url, alt: null }))
    : p?.thumbnail
    ? [{ url: p.thumbnail, alt: null }]
    : [];

  const options: UIOption[] = Array.isArray(p?.options)
    ? p.options.map((o: any) => ({
        id: o.id,
        title: o.title,
        values: Array.isArray(o?.values) ? o.values.map((v: any) => v.value) : [],
      }))
    : [];

  const variants: UIVariant[] = Array.isArray(p?.variants)
    ? p.variants
        .sort((a: any, b: any) => (a?.variant_rank ?? 0) - (b?.variant_rank ?? 0))
        .map((v: any) => {
          const vMeta = (v?.metadata ?? {}) as Record<string, any>;
          const cp = v?.calculated_price;

          const price =
            typeof cp?.calculated_amount === "number"
              ? cp.calculated_amount
              : typeof cp?.original_amount === "number"
              ? cp.original_amount
              : null;

          const optionPairs: [string, string][] = Array.isArray(v?.options)
            ? (v.options
                .map(
                  (ov: any): [string, string] => [
                    ov?.option?.title ?? "",
                    ov?.value ?? "",
                  ]
                )
                .filter((tuple: [string, string]): tuple is [string, string] => Boolean(tuple[0])) as [string, string][])
            : [];

          return {
            id: v.id,
            title: v.title,
            sku: v.sku ?? null,
            manage_inventory: !!v.manage_inventory,
            allow_backorder: !!v.allow_backorder,
            origin_country: v.origin_country ?? null,
            options: Object.fromEntries(optionPairs),
            price,
            currency_code: cp?.currency_code ?? null,
            in_stock: null, // wire inventory later
            mrp: typeof vMeta.mrp === "number" ? vMeta.mrp : null,
          };
        })
    : [];

  // ----- metadata on product -----
  const m = (p?.metadata ?? {}) as Record<string, unknown>;
  const rating: UIRating | null =
    m?.rating && typeof m.rating === "object"
      ? {
          value: Number((m.rating as any).value ?? 0),
          count: Number((m.rating as any).count ?? 0),
        }
      : null;

  const highlights: string[] = Array.isArray(m?.highlights)
    ? (m.highlights as unknown[]).filter((s): s is string => typeof s === "string")
    : [];

  const composition: UIComposition[] = Array.isArray(m?.composition)
    ? (m.composition as unknown[])
        .filter((c: unknown): c is Record<string, unknown> => !!c && typeof c === "object")
        .map((c) => ({
          api: String((c as any).api ?? "").trim(),
          strength: (c as any).strength ? String((c as any).strength) : null,
        }))
        .filter((c) => c.api.length > 0)
    : [];

  const manufacturer: UIManufacturer | null =
    m?.manufacturer && typeof m.manufacturer === "object"
      ? {
          name: (m.manufacturer as any).name ?? null,
          address: (m.manufacturer as any).address ?? null,
          license: (m.manufacturer as any).license ?? null,
        }
      : null;

  return {
    id: p.id,
    title: p.title,
    subtitle: p.subtitle ?? null,
    description: p.description ?? null,
    handle: p.handle,
    type: p?.type?.value ?? null,
    collection: p?.collection ? { id: p.collection.id, title: p.collection.title } : null,
    hs_code: p?.hs_code ?? null,
    origin_country: p?.origin_country ?? null,

    images,
    options,
    variants,

    tags: Array.isArray(p?.tags) ? p.tags.map((t: any) => t.value) : [],
    thumbnail: p?.thumbnail ?? null,

    rx_required: typeof (m as any)?.rx_required === "boolean" ? (m as any).rx_required : null,
    rating,
    highlights,
    composition,
    directions: typeof (m as any)?.directions === "string" ? (m as any).directions : null,
    warnings: Array.isArray((m as any)?.warnings)
      ? ((m as any).warnings as unknown[]).filter((s): s is string => typeof s === "string")
      : [],
    interactions: Array.isArray((m as any)?.interactions)
      ? ((m as any).interactions as unknown[]).filter((s): s is string => typeof s === "string")
      : [],
    side_effects: Array.isArray((m as any)?.side_effects)
      ? ((m as any).side_effects as unknown[]).filter((s): s is string => typeof s === "string")
      : [],
    storage: typeof (m as any)?.storage === "string" ? (m as any).storage : null,
    manufacturer,
    leaflet_url: typeof (m as any)?.leaflet_url === "string" ? (m as any).leaflet_url : null,

    categories: null,
  };
}
