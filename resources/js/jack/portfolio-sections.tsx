import type { ReactNode } from "react";
import { usePortfolioText, usePortfolioTranslation } from "./portfolio-language";
import { PortfolioTabs } from "./portfolio-tabs";
import { projectCategories, usePortfolioRows, type PortfolioRow } from "./portfolio-content";

export function PortfolioSection({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children: ReactNode;
}) {
    return (
        <section
            id={id}
            aria-labelledby={`${id}-heading`}
            className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:gap-6 sm:px-8 sm:py-10 md:px-10"
        >
            <h2
                id={`${id}-heading`}
                data-scroll-reveal="heading"
                className="hero-heading text-[clamp(2.25rem,6vw,5.5rem)] leading-none font-black tracking-tight"
            >
                {title}
            </h2>
            {children}
        </section>
    );
}

function EntryList({ entries }: { entries: PortfolioRow[] }) {
    const text = usePortfolioText();
    return (
        <ul className="grid gap-4 sm:grid-cols-2">
            {entries.map((entry) => (
                <li
                    key={entry.id}
                    data-scroll-reveal
                    className="flex flex-col gap-2 rounded-2xl border border-white/15 p-5 sm:p-6"
                >
                    <h3 className="text-xl font-medium">{text(entry, "title")}</h3>
                    <p className="leading-relaxed text-[#D7E2EA]/80">
                        {text(entry, "description")}
                    </p>
                </li>
            ))}
        </ul>
    );
}

export function AchievementsSection() {
    const t = usePortfolioTranslation();
    const text = usePortfolioText();
    const statistics = usePortfolioRows("statistics");
    const achievements = usePortfolioRows("achievements");
    return (
        <PortfolioSection id="achievements" title={t("Yutuqlar")}>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 lg:grid-cols-4">
                {statistics.map((statistic) => (
                    <div key={statistic.id} className="flex flex-col gap-2 bg-[#0C0C0C] p-5 sm:p-6">
                        <dt className="order-2 text-sm text-[#D7E2EA]/80 sm:text-base">
                            {text(statistic, "label")}
                        </dt>
                        <dd className="text-4xl font-bold tabular-nums sm:text-5xl">
                            {statistic.value}
                        </dd>
                    </div>
                ))}
            </dl>
            <EntryList entries={achievements} />
        </PortfolioSection>
    );
}

export function ProjectArchive() {
    const t = usePortfolioTranslation();
    const text = usePortfolioText();
    const projects = usePortfolioRows("projects");
    const tabs = Object.entries(projectCategories).flatMap(([group, title]) => {
        const entries = projects.filter((project) => project.group === group);
        return entries.length
            ? [
                  {
                      label: `${t(title)} (${entries.length})`,
                      content: (
                          <ul className="grid gap-4 sm:grid-cols-2">
                              {entries.map((project) => (
                                  <li
                                      key={project.id}
                                      data-scroll-reveal
                                      className="flex flex-col gap-2 rounded-2xl bg-white/5 p-5"
                                  >
                                      <h3 className="text-xl font-medium">
                                          {text(project, "title")}
                                      </h3>
                                      <p className="leading-relaxed text-[#D7E2EA]/80">
                                          {text(project, "description")}
                                      </p>
                                      {text(project, "stack") && (
                                          <p className="text-sm text-[#D7E2EA]/70">
                                              {text(project, "stack")}
                                          </p>
                                      )}
                                  </li>
                              ))}
                          </ul>
                      ),
                  },
              ]
            : [];
    });

    if (!tabs.length) return null;

    return (
        <PortfolioSection id="project-archive" title={t("Barcha loyihalar")}>
            <PortfolioTabs label={t("Loyiha yo‘nalishlari")} tabs={tabs} />
        </PortfolioSection>
    );
}

export function ExperienceSections() {
    const t = usePortfolioTranslation();
    const text = usePortfolioText();
    const research = usePortfolioRows("research");
    const timeline = usePortfolioRows("timeline");
    const international = usePortfolioRows("international");
    const education = usePortfolioRows("education");
    const services = usePortfolioRows("services");
    const experiments = usePortfolioRows("experiments");
    const softSkills = usePortfolioRows("softSkills");
    const labTabs = [
        { label: t("Muhandislik laboratoriyasi"), entries: experiments },
        { label: t("Ish uslubim"), entries: softSkills },
    ].filter(({ entries }) => entries.length);

    return (
        <>
            {research.length > 0 && (
                <PortfolioSection id="ai-research" title={t("AI tadqiqotlari")}>
                    <EntryList entries={research} />
                </PortfolioSection>
            )}
            {timeline.length > 0 && (
                <PortfolioSection id="timeline" title={t("Kasbiy yo‘lim")}>
                    <ol className="flex flex-col gap-4 border-l border-white/20 pl-5 sm:pl-8">
                        {timeline.map((entry) => (
                            <li key={entry.id} data-scroll-reveal className="flex flex-col gap-1">
                                <h3 className="text-xl font-medium">{text(entry, "title")}</h3>
                                <p className="leading-relaxed text-[#D7E2EA]/80">
                                    {text(entry, "description")}
                                </p>
                            </li>
                        ))}
                    </ol>
                </PortfolioSection>
            )}
            {international.length > 0 && (
                <PortfolioSection id="international" title={t("Malayziya 2026")}>
                    {international.map((entry) => (
                        <article
                            key={entry.id}
                            data-scroll-reveal
                            className="flex flex-col gap-4 rounded-3xl bg-[#22233a] p-6 sm:p-10 md:p-14"
                        >
                            <h3 className="text-2xl font-medium sm:text-4xl">
                                {text(entry, "title")}
                            </h3>
                            <p className="text-lg">{text(entry, "subtitle")}</p>
                            <p className="max-w-3xl text-[#D7E2EA]/85">
                                {text(entry, "description")}
                            </p>
                        </article>
                    ))}
                </PortfolioSection>
            )}
            {education.length > 0 && (
                <PortfolioSection id="education" title={t("Ta’lim")}>
                    <EntryList entries={education} />
                </PortfolioSection>
            )}
            <PortfolioSection id="softgroup" title={t("SoftGroup Development")}>
                <p data-scroll-reveal="text" className="max-w-3xl text-lg leading-relaxed">
                    {t(
                        "Bizneslar, startaplar va tashkilotlar uchun maxsus dasturiy yechimlar ishlab chiqishga qaratilgan IT tashabbusim. Asosiy yo‘nalishlarimiz raqamlashtirish, avtomatlashtirish va sun’iy intellekt.",
                    )}
                </p>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((service) => (
                        <li
                            key={service.id}
                            data-scroll-reveal
                            className="rounded-2xl border border-white/15 p-4"
                        >
                            {text(service, "title")}
                        </li>
                    ))}
                </ul>
            </PortfolioSection>
            {labTabs.length > 0 && (
                <PortfolioSection id="lab" title={t("Muhandislik va ish uslubi")}>
                    <PortfolioTabs
                        label={t("Muhandislik va ish uslubi")}
                        tabs={labTabs.map(({ label, entries }) => ({
                            label,
                            content: <EntryList entries={entries} />,
                        }))}
                    />
                </PortfolioSection>
            )}
            <PortfolioSection id="vision" title={t("Maqsad va tamoyillar")}>
                <p data-scroll-reveal="text" className="max-w-3xl text-lg leading-relaxed">
                    {t(
                        "Xalqaro darajada AI muhandisi bo‘lishni maqsad qilganman. Men uchun dasturiy tizimning qadri u kundalik ishda qaysi muammoni hal qilishi bilan o‘lchanadi. Grant arizalarini baholash va huquqiy hujjatlardan javob izlash loyihalarida shu tamoyilga tayanaman.",
                    )}
                </p>
            </PortfolioSection>
        </>
    );
}
