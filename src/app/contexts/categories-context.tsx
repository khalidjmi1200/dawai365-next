"use client";
import React, { createContext, useContext, useMemo, useState } from "react";

export type Cat = {
  id: string;
  name: string;
  handle?: string;
  rank?: number;
  parent_category_id: string | null;
  category_children?: Cat[];
};

type Ctx = {
  all: Cat[];
  parents: Cat[];
  getChildren: (id: string) => Cat[];
  findByHandle: (h: string) => Cat | undefined;
  ready: boolean;
  setAll: (v: Cat[]) => void;
};

const CatCtx = createContext<Ctx | null>(null);

const byRank = (a: Cat, b: Cat) =>
  (a.rank ?? 999) - (b.rank ?? 999) || a.name.localeCompare(b.name);

export function CategoriesProvider({
  initialData,
  children,
}: { initialData: Cat[]; children: React.ReactNode }) {
  // keep a single state so we *could* refresh later without refetching everywhere
  const [all, setAll] = useState<Cat[]>(initialData);

  // Parents come from rows where parent_category_id === null
  const parents = useMemo(
    () => all.filter((c) => c.parent_category_id === null).sort(byRank),
    [all]
  );

  // Build child map *from the nested tree on parents* (this respects Medusa ordering)
  const childMap = useMemo(() => {
    const m = new Map<string, Cat[]>();
    parents.forEach((p) => {
      const kids = (p.category_children ?? []).slice().sort(byRank);
      m.set(p.id, kids);
    });
    return m;
  }, [parents]);

  const byHandle = useMemo(
    () => new Map(all.map((c) => [c.handle || c.id, c] as const)),
    [all]
  );

  const value = useMemo<Ctx>(
    () => ({
      all,
      parents,
      getChildren: (id) => childMap.get(id) ?? [],
      findByHandle: (h) => byHandle.get(h),
      ready: true,
      setAll,
    }),
    [all, parents, childMap, byHandle]
  );

  return <CatCtx.Provider value={value}>{children}</CatCtx.Provider>;
}

export function useCategories() {
  const ctx = useContext(CatCtx);
  if (!ctx) throw new Error("useCategories must be used inside <CategoriesProvider>");
  return ctx;
}
