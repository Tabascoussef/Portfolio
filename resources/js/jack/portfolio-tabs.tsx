import { useId, useState, type ReactNode } from "react";

export function PortfolioTabs({
    label,
    tabs,
}: {
    label: string;
    tabs: { label: string; content: ReactNode }[];
}) {
    const id = useId();
    const [active, setActive] = useState(0);

    return (
        <div className="flex flex-col gap-5">
            <div
                data-scroll-reveal
                role="tablist"
                aria-label={label}
                className="flex flex-wrap gap-2"
            >
                {tabs.map((tab, index) => (
                    <button
                        key={`${id}-tab-${index}`}
                        id={`${id}-tab-${index}`}
                        type="button"
                        role="tab"
                        aria-selected={index === active}
                        aria-controls={`${id}-panel-${index}`}
                        tabIndex={index === active ? 0 : -1}
                        onClick={() => setActive(index)}
                        onKeyDown={(event) => {
                            const targets: Record<string, number> = {
                                ArrowLeft: (index + tabs.length - 1) % tabs.length,
                                ArrowRight: (index + 1) % tabs.length,
                                Home: 0,
                                End: tabs.length - 1,
                            };
                            const target = targets[event.key];
                            if (target === undefined) return;

                            event.preventDefault();
                            setActive(target);
                            document.getElementById(`${id}-tab-${target}`)?.focus();
                        }}
                        className="cursor-pointer rounded-full border border-current/30 px-4 py-2 text-left text-sm font-medium hover:border-current focus-visible:outline-2 focus-visible:outline-offset-2 aria-selected:border-transparent aria-selected:bg-[#D7E2EA] aria-selected:text-[#0C0C0C] sm:text-base"
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            {tabs.map((tab, index) => (
                <div
                    key={`${id}-panel-${index}`}
                    id={`${id}-panel-${index}`}
                    role="tabpanel"
                    aria-labelledby={`${id}-tab-${index}`}
                    hidden={index !== active}
                    tabIndex={0}
                >
                    {tab.content}
                </div>
            ))}
        </div>
    );
}
