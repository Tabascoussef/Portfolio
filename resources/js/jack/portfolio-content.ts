import { createContext, useContext } from "react";

export type PortfolioValue = string | number | boolean | null;
export type PortfolioRow = { id: string; [key: string]: PortfolioValue };
export type PortfolioContent = Record<string, PortfolioRow[]>;

export const PortfolioContentContext = createContext<PortfolioContent>({});

export const projectCategories = {
    university: "Universitet va boshqaruv tizimlari",
    ai: "Sun’iy intellekt va avtomatlashtirish",
    business: "Biznes loyihalari",
    publications: "Ilmiy nashrlar va interfeyslar",
} as const;

export function usePortfolioRows(section: string): PortfolioRow[] {
    return useContext(PortfolioContentContext)[section] ?? [];
}
