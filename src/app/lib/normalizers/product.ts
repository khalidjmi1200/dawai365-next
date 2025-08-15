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
                const vMeta = (v?.metadata ?? {}) as Record<string, unknown>;

                // Build [key, value] entries with explicit tuple typing
                const entries: [string, string][] = Array.isArray(v?.options)
                    ? v.options
                        .map((ov: any): [string, string] => [
                            String(ov?.option?.title ?? ""),
                            String(ov?.value ?? ""),
                        ])
                        .filter(([key]: [string, string]) => key.length > 0)
                    : [];

                return {
                    id: v.id,
                    title: v.title,
                    sku: v.sku ?? null,
                    manage_inventory: !!v.manage_inventory,
                    allow_backorder: !!v.allow_backorder,
                    origin_country: v.origin_country ?? null,
                    options: Object.fromEntries(entries),
                    // enrich later with region pricing/inventory
                    price: null,
                    currency_code: null,
                    in_stock: null,
                    // NEW: MRP from variant metadata
                    mrp: typeof vMeta.mrp === "number" ? vMeta.mrp : null,
                };
            })
        : [];

    // ----- metadata on product -----
    const m = (p?.metadata ?? {}) as Record<string, unknown>;

    const rating: UIRating | null =
        m?.rating && typeof m.rating === "object"
            ? {
                value: Number((m as any).rating.value ?? 0),
                count: Number((m as any).rating.count ?? 0),
            }
            : null;

    const highlights: string[] = Array.isArray((m as any)?.highlights)
        ? (m as any).highlights.filter((s: unknown): s is string => typeof s === "string")
        : [];

    const compRaw: unknown[] = Array.isArray((m as any)?.composition) ? (m as any).composition as unknown[] : [];

    const composition: UIComposition[] = compRaw
        .filter((c: unknown): c is Record<string, unknown> => !!c && typeof c === "object")
        .map((c: Record<string, unknown>) => ({
            api: String((c as any).api ?? "").trim(),
            strength: (c as any).strength != null ? String((c as any).strength) : null,
        }))
        .filter((c: UIComposition) => c.api.length > 0);

    const manufacturer: UIManufacturer | null =
        (m as any)?.manufacturer && typeof (m as any).manufacturer === "object"
            ? {
                name: (m as any).manufacturer.name ?? null,
                address: (m as any).manufacturer.address ?? null,
                license: (m as any).manufacturer.license ?? null,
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

        // metadata-backed fields
        rx_required: typeof (m as any)?.rx_required === "boolean" ? (m as any).rx_required : null,
        rating,
        highlights,
        composition,
        directions: typeof (m as any)?.directions === "string" ? (m as any).directions : null,
        warnings: Array.isArray((m as any)?.warnings)
            ? (m as any).warnings.filter((s: unknown): s is string => typeof s === "string")
            : [],
        interactions: Array.isArray((m as any)?.interactions)
            ? (m as any).interactions.filter((s: unknown): s is string => typeof s === "string")
            : [],
        side_effects: Array.isArray((m as any)?.side_effects)
            ? (m as any).side_effects.filter((s: unknown): s is string => typeof s === "string")
            : [],
        storage: typeof (m as any)?.storage === "string" ? (m as any).storage : null,
        manufacturer,
        leaflet_url: typeof (m as any)?.leaflet_url === "string" ? (m as any).leaflet_url : null,

        categories: null,
    };
}
