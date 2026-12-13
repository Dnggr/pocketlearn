"use client";
import { createContext, useContext } from "react";
import type { CatalogCourse } from "@/content/types";

const Catalog = createContext<CatalogCourse[]>([]);

export function CatalogProvider({ catalog, children }: { catalog: CatalogCourse[]; children: React.ReactNode }) {
  return <Catalog.Provider value={catalog}>{children}</Catalog.Provider>;
}

export const useCatalog = () => useContext(Catalog);
