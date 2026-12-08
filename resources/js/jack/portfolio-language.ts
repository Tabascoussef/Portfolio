import { createContext, useContext } from "react";
import { english } from "./portfolio-english";
import { usePortfolioRows, type PortfolioRow } from "./portfolio-content";

export type PortfolioLanguage = "uz" | "en";

export const PortfolioLanguageContext = createContext<PortfolioLanguage>("uz");

export function usePortfolioText() {
    const language = useContext(PortfolioLanguageContext);

    return (row: PortfolioRow, key: string): string =>
        String((language === "en" && row[key + "En"]) || row[key] || "");
}

export function usePortfolioTranslation() {
    const language = useContext(PortfolioLanguageContext);
    const labels = usePortfolioRows("copy");

    return (text: string): string => {
        const label = labels.find((row) => row.id === text);
        if (language === "en") {
            return String(
                label?.valueEn ||
                    label?.value ||
                    (Object.hasOwn(english, text) ? english[text] : text),
            );
        }

        return String(label?.value ?? text);
    };
}
