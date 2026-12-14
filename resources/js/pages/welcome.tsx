import { Form, Head } from "@inertiajs/react";
import { ArrowUp, ArrowUpRight, CheckCircle2, Mail, Send, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import ContactMessageController from "@/actions/App/Http/Controllers/ContactMessageController";
import {
    PortfolioContentContext,
    projectCategories,
    usePortfolioRows,
    type PortfolioContent,
    type PortfolioRow,
} from "../jack/portfolio-content";
import {
    AchievementsSection,
    ExperienceSections,
    ProjectArchive,
} from "../jack/portfolio-sections";
import { HeroTechnology } from "../jack/hero-technology";
import { PortfolioTabs } from "../jack/portfolio-tabs";
import { createScrollSwarm } from "../jack/scroll-swarm";
import {
    PortfolioLanguageContext,
    usePortfolioText,
    usePortfolioTranslation,
    type PortfolioLanguage,
} from "../jack/portfolio-language";
import "../../css/jack.css";

const projectSurfaces = [
    "bg-[#8b0923] text-white",
    "bg-[#22233a] text-[#d7e2ea]",
    "bg-[#243229] text-[#ecf2e4]",
];

const sectionHeading =
    "text-center text-[clamp(2.75rem,11vw,150px)] leading-none font-black tracking-tight uppercase";

function useReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        const sync = () => setReduced(mediaQuery.matches);
        sync();
        mediaQuery.addEventListener("change", sync);
        return () => mediaQuery.removeEventListener("change", sync);
    }, []);

    return reduced;
}

function FadeIn({
    children,
    className,
    delay = 0,
    duration = 0.7,
    x = 0,
    y = 30,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    duration?: number;
    x?: number;
    y?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);
    const reduced = useReducedMotion();

    useEffect(() => {
        if (reduced) return;
        const element = ref.current;
        if (!element) return;

        if (typeof IntersectionObserver === "undefined") {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                setVisible(Boolean(entry?.isIntersecting));
            },
            { rootMargin: "50px", threshold: 0 },
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [reduced]);

    const style: CSSProperties | undefined = reduced
        ? undefined
        : {
              opacity: visible ? 1 : 0,
              transform: visible ? "translate3d(0, 0, 0)" : `translate3d(${x}px, ${y}px, 0)`,
              transitionProperty: "opacity, transform",
              transitionDuration: `${duration}s`,
              transitionDelay: `${delay}s`,
              transitionTimingFunction: "cubic-bezier(0.25, 0.1, 0.25, 1)",
          };

    return (
        <div ref={ref} data-scroll-fade className={className} style={style}>
            {children}
        </div>
    );
}

function ContactButton() {
    const t = usePortfolioTranslation();
    return (
        <p className="max-w-[180px] text-[clamp(0.75rem,1.4vw,1.5rem)] leading-snug font-light tracking-wide uppercase sm:max-w-[240px] md:max-w-[300px]">
                       <a
    href="https://softgroup.uz/"
    target="_blank"
    rel="noopener noreferrer"
    className="
        group relative inline-flex items-center gap-2.5
        overflow-hidden rounded-full
        border border-emerald-400/20
        bg-emerald-400/[0.06]
        px-4 py-2
        text-sm font-medium text-[#D7E2EA]
        transition-all duration-500
        hover:-translate-y-0.5
        hover:border-emerald-400/50
        hover:bg-emerald-400/10
        hover:shadow-[0_0_24px_rgba(52,211,153,0.15)]
    "
>
 

    <span className="transition-colors duration-300 group-hover:text-emerald-300">
        {t("Softgroup.uz asoschisi")}
    </span>

    <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="
            text-emerald-400
            transition-transform duration-300
            group-hover:-translate-y-0.5
            group-hover:translate-x-0.5
        "
    >
        <path d="M7 17 17 7M7 7h10v10" />
    </svg>
</a>
                    </p>
    );
}

function Magnet() {
    const t = usePortfolioTranslation();
    const [profile] = usePortfolioRows("profile");
    const anchor = useRef<HTMLDivElement>(null);
    const image = useRef<HTMLImageElement>(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const wrapper = anchor.current;
        const target = image.current;
        if (reduced || !wrapper || !target) return;

        const reset = () => {
            target.style.transition = "transform 0.6s ease-in-out";
            target.style.transform = "translate3d(0, 0, 0)";
        };
        const move = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            const { left, right, top, bottom, width, height } = wrapper.getBoundingClientRect();
            const { clientX, clientY } = event;
            if (
                bottom < 0 ||
                top > window.innerHeight ||
                clientX < left - 150 ||
                clientX > right + 150 ||
                clientY < top - 150 ||
                clientY > bottom + 150
            ) {
                reset();
                return;
            }
            target.style.transition = "transform 0.3s ease-out";
            target.style.transform = `translate3d(${(clientX - left - width / 2) / 3}px, ${(clientY - top - height / 2) / 3}px, 0)`;
        };

        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("blur", reset);
        document.documentElement.addEventListener("pointerleave", reset);
        return () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("blur", reset);
            document.documentElement.removeEventListener("pointerleave", reset);
            reset();
        };
    }, [reduced]);

    if (!profile) return null;

    return (
        <div ref={anchor}>
            <img
                ref={image}
                src={String(profile.portrait)}
                alt={t("Yusuf Dev 3D portreti")}
                fetchPriority="high"
                draggable={false}
                className="block max-h-[64svh] w-full object-contain object-bottom will-change-transform"
            />
        </div>
    );
}

function HeroSection({
    language,
    onLanguageChange,
}: {
    language: PortfolioLanguage;
    onLanguageChange: (language: PortfolioLanguage) => void;
}) {
    const t = usePortfolioTranslation();
    const projects = usePortfolioRows("projects");
    const timeline = usePortfolioRows("timeline");
    const profile = usePortfolioRows("profile");
    const decorations = usePortfolioRows("decorations");
    const projectTarget = projects.some((project) => project.featured)
        ? "#projects"
        : "#project-archive";

    return (
        <section id="hero" className="relative isolate flex flex-col overflow-clip">
            <HeroTechnology />
            <FadeIn y={-20} className="relative z-20">
                <nav
                    aria-label={t("Portfolio navigatsiyasi")}
                    className="flex flex-wrap justify-between gap-2 px-6 pt-6 text-xs font-medium tracking-wider uppercase sm:text-sm md:px-10 md:pt-8 md:text-lg lg:text-[1.4rem] min-[2560px]:mx-auto min-[2560px]:max-w-[2240px] min-[2560px]:text-[1.7rem]"
                >
                    {[
                        ...(profile.length || decorations.length
                            ? [["Men haqimda", "#about"]]
                            : []),
                        ["Yutuqlar", "#achievements"],
                        ...(projects.length ? [["Loyihalar", projectTarget]] : []),
                        ...(timeline.length ? [["Tajriba", "#timeline"]] : []),
                        ["Bog‘lanish", "#contact"],
                    ].map(([label, href]) => (
                        <a
                            key={label}
                            href={href}
                            className="transition-opacity duration-200 hover:opacity-70"
                        >
                            {t(label)}
                        </a>
                    ))}
                    <select
                        aria-label={t("Til tanlash")}
                        value={language}
                        onChange={(event) =>
                            onLanguageChange(event.target.value === "en" ? "en" : "uz")
                        }
                        className="max-w-full cursor-pointer rounded-full border border-[#D7E2EA]/40 bg-[#0C0C0C] px-3 py-1 text-sm normal-case"
                    >
                        <option value="uz" lang="uz">
                            O‘zbekcha
                        </option>
                        <option value="en" lang="en">
                            English
                        </option>
                    </select>
                </nav>
            </FadeIn>
            <FadeIn delay={0.15} y={40} className="relative z-10 mt-5 sm:mt-4">
                <h1 className="hero-heading w-full px-4 text-center text-[clamp(2rem,10vw,10rem)] leading-tight font-black tracking-tight uppercase min-[2560px]:text-[clamp(10rem,7.1vw,15rem)]">
                    {t("Salom, men Yusuf")}
                </h1>
            </FadeIn>
            <div className="pointer-events-none z-10 mx-auto w-[min(85vw,260px)] sm:w-[360px] lg:w-[420px] min-[2560px]:w-[min(24vw,650px)]">
                <FadeIn delay={0.6}>
                    <Magnet />
                </FadeIn>
            </div>
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-6 pb-6 md:px-10 min-[2560px]:mx-auto min-[2560px]:w-full min-[2560px]:max-w-[2240px]">
                <FadeIn delay={0.35} y={20}>
                    <p className="max-w-[180px] text-[clamp(0.75rem,1.4vw,1.5rem)] leading-snug font-light tracking-wide uppercase sm:max-w-[240px] md:max-w-[300px]">
                        {t(
                            "Muhammadyusuf Azimjonov · Full-stack dasturchi va AI muhandisligi ",
                        )}
                       
                    </p>
                    
                   
                </FadeIn>
                <FadeIn delay={0.5} y={20}>
                    <ContactButton />
                </FadeIn>
            </div>
        </section>
    );
}

function MarqueeRow({ images, direction }: { images: PortfolioRow[]; direction: number }) {
    const text = usePortfolioText();
    const copies = images.length > 1 ? 4 : 1;
    const row = useRef<HTMLDivElement>(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const track = row.current;
        if (!track || reduced || copies === 1) return;
        const desktop = window.matchMedia("(min-width: 64rem)");
        const section = track.closest("section");
        let frame = 0;
        const update = () => {
            frame = 0;
            if (!section || !desktop.matches) {
                track.style.removeProperty("transform");
                return;
            }

            const offset = (window.innerHeight - section.getBoundingClientRect().top) * 0.3 - 200;
            const width = track.scrollWidth / copies;
            const shift = (((offset * direction) % width) + width) % width;
            track.style.transform = `translateX(${shift - width}px)`;
        };
        const schedule = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };
        schedule();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            window.cancelAnimationFrame(frame);
            track.style.removeProperty("transform");
        };
    }, [copies, direction, reduced]);

    return (
        <div
            data-scroll-reveal="gallery"
            className="w-full overflow-x-auto motion-safe:lg:overflow-x-clip"
            tabIndex={0}
        >
            <div ref={row} className="flex w-max will-change-transform">
                {Array.from({ length: copies }, (_, copy) => (
                    <div
                        key={copy}
                        aria-hidden={copy > 0}
                        className={
                            copy ? "hidden gap-3 pr-3 motion-safe:lg:flex" : "flex gap-3 pr-3"
                        }
                    >
                        {images.map((image) => (
                            <img
                                key={image.id}
                                src={String(image.src)}
                                alt={copy ? "" : text(image, "alt")}
                                width={420}
                                height={270}
                                loading="lazy"
                                decoding="async"
                                className="h-[180px] w-[280px] rounded-2xl bg-[#f4f4f4] object-contain sm:h-[270px] sm:w-[420px] lg:w-[max(420px,17vw)]"
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

function GallerySection() {
    const t = usePortfolioTranslation();
    const galleryImages = usePortfolioRows("gallery");
    if (!galleryImages.length) return null;

    const split = Math.max(1, Math.floor(galleryImages.length / 2));
    const sources = new Map(
        galleryImages.flatMap(({ source, sourceTitle }) =>
            typeof source === "string" && source
                ? [[source, String(sourceTitle || source)] as const]
                : [],
        ),
    );
    return (
        <section
            id="gallery"
            aria-labelledby="gallery-heading"
            className="flex flex-col gap-3 overflow-x-clip pt-6 pb-6 sm:pt-10"
        >
            <h2
                id="gallery-heading"
                data-scroll-reveal="heading"
                className="px-6 text-sm font-medium tracking-widest uppercase md:px-10"
            >
                {t("Galereya")}
            </h2>
            <MarqueeRow images={galleryImages.slice(0, split)} direction={1} />
            {galleryImages.length > split && (
                <MarqueeRow images={galleryImages.slice(split)} direction={-1} />
            )}
            {sources.size > 0 && (
                <div className="flex flex-wrap gap-x-4 gap-y-2 px-6 text-xs md:px-10 sm:text-sm">
                    {[...sources].map(([source, title]) => (
                        <a
                            key={source}
                            href={source}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#D7E2EA]/75 underline underline-offset-4 hover:text-white"
                        >
                            {title}
                            <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                    ))}
                </div>
            )}
        </section>
    );
}

function AnimatedText({ text }: { text: string }) {
    const paragraph = useRef<HTMLParagraphElement>(null);
    const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const reduced = useReducedMotion();

    const words = useMemo(() => {
        let index = 0;
        return text.split(" ").map((word, wordIndex) => {
            if (wordIndex > 0) index += 1;
            const chars = Array.from(word).map((value) => ({
                value,
                position: index++,
            }));
            return { wordIndex, chars };
        });
    }, [text]);

    useEffect(() => {
        const element = paragraph.current;
        if (!element || reduced) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const rect = element.getBoundingClientRect();
            const vh = window.innerHeight;
            const progress = Math.max(
                0,
                Math.min(1, (vh * 0.8 - rect.top) / Math.max(1, vh * 0.6 + rect.height)),
            );

            for (let i = 0; i < charRefs.current.length; i++) {
                const span = charRefs.current[i];
                if (!span) continue;
                const opacity = 0.2 + 0.8 * Math.max(0, Math.min(1, progress * text.length - i));
                span.style.opacity = opacity.toFixed(3);
            }
        };

        const schedule = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };

        schedule();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            window.cancelAnimationFrame(frame);
        };
    }, [reduced, text]);

    return (
        <p
            ref={paragraph}
            className="max-w-[560px] text-center text-[clamp(1rem,2vw,1.35rem)] leading-relaxed font-medium"
        >
            {reduced ? (
                text
            ) : (
                <>
                    <span className="sr-only">{text}</span>
                    <span aria-hidden="true">
                        {words.map(({ wordIndex, chars }) => (
                            <span key={wordIndex}>
                                {wordIndex > 0 && " "}
                                <span className="inline-block whitespace-nowrap">
                                    {chars.map(({ value, position }) => (
                                        <span key={position} className="relative inline-block">
                                            <span className="invisible">{value}</span>
                                            <span
                                                ref={(el) => {
                                                    charRefs.current[position] = el;
                                                }}
                                                style={{ opacity: 0.2 }}
                                                className="absolute inset-0"
                                            >
                                                {value}
                                            </span>
                                        </span>
                                    ))}
                                </span>
                            </span>
                        ))}
                    </span>
                </>
            )}
        </p>
    );
}

const decorationPositions = [
    "top-[4%] left-[1%] w-[100px] sm:left-[2%] sm:w-[160px] md:left-[4%] md:w-[210px]",
    "bottom-[6%] left-[3%] w-[80px] sm:bottom-[8%] sm:left-[6%] sm:w-[140px] md:left-[10%] md:w-[180px]",
    "top-[4%] right-[1%] w-[100px] sm:right-[2%] sm:w-[160px] md:right-[4%] md:w-[210px]",
    "right-[3%] bottom-[6%] w-[100px] sm:right-[6%] sm:bottom-[8%] sm:w-[170px] md:right-[10%] md:w-[220px]",
];
const decorationDelays = [0.1, 0.25, 0.15, 0.3];

function AboutSection() {
    const t = usePortfolioTranslation();
    const text = usePortfolioText();
    const [profile] = usePortfolioRows("profile");
    const decorations = usePortfolioRows("decorations");
    if (!profile && !decorations.length) return null;

    return (
        <section
            id="about"
            className="relative isolate flex flex-col items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 md:px-10"
        >
            {decorations.map((decoration, index) => (
                <FadeIn
                    key={decoration.id}
                    className={`pointer-events-none absolute -z-10 ${decorationPositions[index % decorationPositions.length]}`}
                    delay={decorationDelays[index % decorationDelays.length]}
                    x={index < 2 ? -80 : 80}
                    y={0}
                    duration={0.9}
                >
                    <img src={String(decoration.src)} alt="" loading="lazy" className="w-full" />
                </FadeIn>
            ))}
            <div className="flex flex-col items-center gap-6 sm:gap-8">
                <h2 data-scroll-reveal="heading" className={`hero-heading ${sectionHeading}`}>
                    {t("Men haqimda")}
                </h2>
                {profile && (
                    <>
                        <AnimatedText text={text(profile, "intro")} />
                        <p
                            data-scroll-reveal="text"
                            className="max-w-3xl text-center text-lg leading-relaxed sm:text-xl"
                        >
                            {text(profile, "about")}
                        </p>
                    </>
                )}
            </div>
            <FadeIn>
                <ContactButton />
            </FadeIn>
        </section>
    );
}

function SkillsSection() {
    const t = usePortfolioTranslation();
    const text = usePortfolioText();
    const skills = usePortfolioRows("skills");
    if (!skills.length) return null;
    return (
        <section
            id="skills"
            className="rounded-t-[40px] bg-white px-5 py-10 text-[#0C0C0C] sm:rounded-t-[50px] sm:px-8 sm:py-14 md:rounded-t-[60px] md:px-10"
        >
            <FadeIn className="mb-5 sm:mb-8">
                <h2 className={sectionHeading}>{t("Ko‘nikmalar")}</h2>
            </FadeIn>
            <div className="mx-auto max-w-5xl">
                <PortfolioTabs
                    label={t("Ko‘nikma yo‘nalishlari")}
                    tabs={skills.map((skill) => ({
                        label: text(skill, "title"),
                        content: (
                            <ul className="flex flex-wrap gap-2">
                                {text(skill, "description")
                                    .split(" · ")
                                    .map((technology) => (
                                        <li
                                            key={technology}
                                            data-scroll-reveal
                                            className="rounded-xl bg-black/5 px-3 py-2"
                                        >
                                            {t(technology)}
                                        </li>
                                    ))}
                            </ul>
                        ),
                    }))}
                />
            </div>
        </section>
    );
}

function ProjectCard({ project, index }: { project: PortfolioRow; index: number }) {
    const t = usePortfolioTranslation();
    const text = usePortfolioText();
    const category = projectCategories[project.group as keyof typeof projectCategories];
    const stack = text(project, "stack");
    const surface = projectSurfaces[index % projectSurfaces.length];
    return (
        <article
            data-scroll-reveal
            className={`${surface} flex flex-col gap-3 rounded-3xl p-6 sm:p-8`}
        >
            <p className="text-xs tracking-widest uppercase opacity-80 sm:text-sm">{t(category)}</p>
            <h3 className="text-2xl leading-tight font-medium sm:text-3xl">
                {text(project, "featuredTitle") || text(project, "title")}
            </h3>
            <p className="text-lg leading-relaxed">{text(project, "description")}</p>
            <ul
                aria-label={t("Texnologiyalar")}
                className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs tracking-wider uppercase sm:text-sm"
            >
                {stack &&
                    stack
                        .split(" · ")
                        .map((technology) => <li key={technology}>{t(technology)}</li>)}
            </ul>
        </article>
    );
}

function ProjectsSection() {
    const t = usePortfolioTranslation();
    const projects = usePortfolioRows("projects")
        .filter((project) => project.featured)
        .sort((left, right) => Number(left.featuredOrder) - Number(right.featuredOrder));
    if (!projects.length) return null;
    return (
        <section id="projects" className="bg-[#0C0C0C] px-5 pt-10 sm:px-8 sm:pt-14 md:px-10">
            <div className="mx-auto flex max-w-7xl flex-col gap-6">
                <h2 data-scroll-reveal="heading" className={`hero-heading ${sectionHeading}`}>
                    {t("Tanlangan loyihalar")}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                    {projects.map((project, index) => (
                        <ProjectCard key={project.id} project={project} index={index} />
                    ))}
                </div>
                <a
                    href="#project-archive"
                    className="inline-flex items-center gap-2 self-start rounded-full border border-current px-5 py-2 hover:bg-white/10"
                >
                    {t("Barcha loyihalar")}
                    <ArrowUpRight size={16} aria-hidden="true" />
                </a>
            </div>
        </section>
    );
}

const inputClass =
    "w-full rounded-2xl border border-[#D7E2EA]/20 bg-[#0C0C0C] px-4 py-3 text-sm text-[#D7E2EA] placeholder:text-[#D7E2EA]/40 focus:border-[#D7E2EA] focus:outline-none sm:px-5 sm:py-3.5 sm:text-base";

function ContactSection() {
    const t = usePortfolioTranslation();
    const [profile] = usePortfolioRows("profile");
    const github = String(profile?.github ?? "");
    const contactEmail = String(profile?.email ?? "");
    return (
        <footer
            id="contact"
            className="flex flex-col items-center gap-7 px-5 py-10 text-center sm:px-8 md:px-10"
        >
            <div className="flex flex-col items-center gap-6">
                <h2 data-scroll-reveal="heading" className={`hero-heading ${sectionHeading}`}>
                    {t("Bog‘lanish")}
                </h2>
                <p
                    data-scroll-reveal="text"
                    className="max-w-xl text-sm leading-relaxed font-light text-[#D7E2EA]/75 sm:text-base"
                >
                    {t(
                        "Loyiha g‘oyangiz bormi yoki hamkorlik qilmoqchimisiz? Quyidagi forma orqali xabar qoldiring yoki bevosita bog‘laning.",
                    )}
                </p>
                {profile && (
                    <div
                        data-scroll-reveal
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        <a
                            href={github}
                            target="_blank"
                            rel="noreferrer"
                            className="jack-contact inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-medium tracking-widest uppercase"
                        >
                            GitHub <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                        <a
                            href={`mailto:${contactEmail}`}
                            className="inline-flex items-center gap-2 rounded-full border-2 border-[#D7E2EA] px-7 py-3 text-sm font-medium tracking-widest uppercase transition-colors hover:bg-[#D7E2EA]/10"
                        >
                            <Mail size={16} aria-hidden="true" />
                            {contactEmail}
                        </a>
                    </div>
                )}
            </div>

            <div
                data-scroll-reveal
                className="w-full max-w-2xl rounded-[32px] border-2 border-[#D7E2EA]/20 bg-[#121214] p-6 text-left sm:rounded-[40px] sm:p-8 md:p-10"
            >
                <Form
                    {...ContactMessageController.store.form()}
                    resetOnSuccess
                    options={{ preserveScroll: true }}
                    className="flex flex-col gap-5"
                >
                    {({ errors, processing, wasSuccessful }) => (
                        <>
                            {wasSuccessful && (
                                <div
                                    role="status"
                                    className="flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
                                >
                                    <CheckCircle2
                                        size={18}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        {t(
                                            "Xabaringiz muvaffaqiyatli yuborildi! Tez orada siz bilan bog‘lanaman.",
                                        )}
                                    </span>
                                </div>
                            )}

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="contact-name"
                                        className="text-xs font-medium tracking-widest text-[#D7E2EA]/80 uppercase"
                                    >
                                        {t("Ismingiz")}
                                    </label>
                                    <input
                                        id="contact-name"
                                        name="name"
                                        type="text"
                                        required
                                        autoComplete="name"
                                        placeholder={t("Ismingizni kiriting")}
                                        className={inputClass}
                                    />
                                    {errors.name && (
                                        <p className="text-xs text-rose-400">{t(errors.name)}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="contact-email"
                                        className="text-xs font-medium tracking-widest text-[#D7E2EA]/80 uppercase"
                                    >
                                        {t("Email manzilingiz")}
                                    </label>
                                    <input
                                        id="contact-email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        placeholder={t("siz@example.com")}
                                        className={inputClass}
                                    />
                                    {errors.email && (
                                        <p className="text-xs text-rose-400">{t(errors.email)}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor="contact-subject"
                                    className="text-xs font-medium tracking-widest text-[#D7E2EA]/80 uppercase"
                                >
                                    {t("Mavzu (ixtiyoriy)")}
                                </label>
                                <input
                                    id="contact-subject"
                                    name="subject"
                                    type="text"
                                    placeholder={t("Masalan: Veb-ilova ishlab chiqish")}
                                    className={inputClass}
                                />
                                {errors.subject && (
                                    <p className="text-xs text-rose-400">{t(errors.subject)}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor="contact-message"
                                    className="text-xs font-medium tracking-widest text-[#D7E2EA]/80 uppercase"
                                >
                                    {t("Xabaringiz")}
                                </label>
                                <textarea
                                    id="contact-message"
                                    name="message"
                                    required
                                    rows={4}
                                    placeholder={t(
                                        "Loyihangiz yoki savolingiz haqida qisqacha yozing...",
                                    )}
                                    className={`${inputClass} resize-y`}
                                />
                                {errors.message && (
                                    <p className="text-xs text-rose-400">{t(errors.message)}</p>
                                )}
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="jack-contact inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-xs font-medium tracking-widest text-white uppercase disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                                >
                                    <Send size={15} aria-hidden="true" />
                                    {processing ? t("Yuborilmoqda...") : t("Xabar yuborish")}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <p
                data-scroll-reveal="text"
                className="pt-4 text-xs tracking-widest text-[#D7E2EA]/50 uppercase"
            >
                {t("© 2026 Yusuf Dev · Laravel & React bilan yaratilgan")}
            </p>
        </footer>
    );
}

function ScrollToTop() {
    const t = usePortfolioTranslation();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const sync = () => setVisible(window.scrollY > 500);
        sync();
        window.addEventListener("scroll", sync, { passive: true });
        return () => window.removeEventListener("scroll", sync);
    }, []);

    if (!visible) return null;

    const label = t("Sahifa boshiga qaytish");

    return (
        <a
            href="#top"
            aria-label={label}
            title={label}
            className="jack-contact fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 grid size-12 place-items-center rounded-full text-white transition-transform hover:-translate-y-1 motion-reduce:transition-none sm:right-8 sm:bottom-8 sm:size-14"
        >
            <ArrowUp size={23} aria-hidden="true" />
            <Sparkles
                size={11}
                aria-hidden="true"
                className="absolute top-2 right-1.5 text-[#e6adff]"
            />
        </a>
    );
}

export default function Welcome({ portfolio }: { portfolio: PortfolioContent }) {
    const [language, setLanguage] = useState<PortfolioLanguage>("uz");

    useEffect(() => {
        try {
            if (window.localStorage.getItem("portfolio-language") === "en") setLanguage("en");
        } catch {
            // Language selection still works when storage is unavailable.
        }
    }, []);

    useEffect(() => {
        const previous = document.documentElement.lang;
        document.documentElement.lang = language;
        return () => {
            document.documentElement.lang = previous;
        };
    }, [language]);

    function changeLanguage(nextLanguage: PortfolioLanguage) {
        setLanguage(nextLanguage);
        try {
            window.localStorage.setItem("portfolio-language", nextLanguage);
        } catch {
            // The current page can still use the selected language.
        }
    }

    return (
        <PortfolioContentContext.Provider value={portfolio}>
            <PortfolioLanguageContext.Provider value={language}>
                <PortfolioHome language={language} onLanguageChange={changeLanguage} />
            </PortfolioLanguageContext.Provider>
        </PortfolioContentContext.Provider>
    );
}

function PortfolioHome({
    language,
    onLanguageChange,
}: {
    language: PortfolioLanguage;
    onLanguageChange: (language: PortfolioLanguage) => void;
}) {
    const t = usePortfolioTranslation();
    const page = useRef<HTMLElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const element = page.current;
        if (!element || typeof IntersectionObserver === "undefined") return;

        const swarm = canvas.current && createScrollSwarm(canvas.current);
        const enter = new IntersectionObserver(
            (entries) => {
                for (const { target, isIntersecting } of entries) {
                    if (!isIntersecting || target.hasAttribute("data-scroll-revealed")) continue;

                    target.setAttribute("data-scroll-revealed", "");
                    swarm?.rebuild(target);
                }
            },
            { rootMargin: "24px 0px" },
        );

        const leave = new IntersectionObserver(
            (entries) => {
                for (const { target, isIntersecting } of entries) {
                    if (!isIntersecting) target.removeAttribute("data-scroll-revealed");
                }
            },
            { rootMargin: "80px 0px" },
        );

        element.querySelectorAll("[data-scroll-reveal]").forEach((target) => {
            enter.observe(target);
            leave.observe(target);
        });
        element.setAttribute("data-scroll-effects", "");

        return () => {
            enter.disconnect();
            leave.disconnect();
            swarm?.dispose();
            element.removeAttribute("data-scroll-effects");
        };
    }, []);

    return (
        <main
            ref={page}
            id="top"
            lang={language}
            tabIndex={-1}
            className="jack-page overflow-x-clip"
        >
            <Head title={t("Muhammadyusuf Azimjonov — Full-stack dasturchi")}>
                <meta
                    name="description"
                    content={t(
                        "Muhammadyusuf Azimjonovning dasturiy loyihalari, AI tadqiqotlari, hackathon yutuqlari va xalqaro akademik tajribasi.",
                    )}
                />
                <link
                    head-key="jack-font"
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700;800;900&display=swap"
                />
            </Head>
            <canvas
                ref={canvas}
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-30 h-dvh w-full motion-reduce:hidden"
            />
            <HeroSection language={language} onLanguageChange={onLanguageChange} />
            <GallerySection />
            <AboutSection />
            <AchievementsSection />
            <SkillsSection />
            <ProjectsSection />
            <ProjectArchive />
            <ExperienceSections />
            <ContactSection />
            <ScrollToTop />
        </main>
    );
}
