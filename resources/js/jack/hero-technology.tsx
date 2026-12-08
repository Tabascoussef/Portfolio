import { useEffect, useRef, type CSSProperties } from "react";

import { usePortfolioRows } from "./portfolio-content";

export function HeroTechnology() {
    const layer = useRef<HTMLDivElement>(null);
    const technologies = usePortfolioRows("logos");

    useEffect(() => {
        const background = layer.current;
        const hero = background?.closest("section");
        if (!hero || !background) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        background.querySelectorAll<HTMLElement>(".jack-tech-logo").forEach((logo) => {
            logo.style.setProperty("--logo-offset-x", `${Math.random() * 20 - 10}px`);
            logo.style.setProperty("--logo-offset-y", `${Math.random() * 24 - 12}px`);
            logo.style.setProperty("--logo-angle-jitter", `${Math.random() * 24 - 12}deg`);
            logo.style.setProperty("--logo-pulse-duration", `${0.9 + Math.random() * 0.55}s`);
            logo.style.setProperty("--logo-pulse-delay", `-${Math.random() * 1.45}s`);
        });

        let frame = 0;
        const reset = () => {
            window.cancelAnimationFrame(frame);
            background.style.removeProperty("--hero-pointer-x");
            background.style.removeProperty("--hero-pointer-y");
        };

        const move = (event: PointerEvent) => {
            if (event.pointerType !== "mouse" || reducedMotion.matches) return;

            const { clientX, clientY } = event;
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(() => {
                const { left, top, width, height } = hero.getBoundingClientRect();
                const horizontal = (clientX - left) / width - 0.5;
                const vertical = (clientY - top) / height - 0.5;
                background.style.setProperty("--hero-pointer-x", `${horizontal * 112}px`);
                background.style.setProperty("--hero-pointer-y", `${vertical * 88}px`);
            });
        };

        hero.addEventListener("pointermove", move, { passive: true });
        hero.addEventListener("pointerleave", reset);
        reducedMotion.addEventListener("change", reset);

        return () => {
            hero.removeEventListener("pointermove", move);
            hero.removeEventListener("pointerleave", reset);
            reducedMotion.removeEventListener("change", reset);
            reset();
        };
    }, []);

    return (
        <div
            ref={layer}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[26%] bottom-[27%] z-0 min-[2560px]:inset-x-[10%]"
        >
            {technologies.map(({ id, src, glow, x, y, angle }, index) => (
                <span
                    key={id}
                    className="jack-tech-logo absolute block w-[clamp(2rem,5.5vw,5.5rem)] min-[2560px]:w-[clamp(5.5rem,3.4vw,8.5rem)]"
                    style={
                        {
                            "--logo-x": `${x}%`,
                            "--logo-y": `${y}%`,
                            "--logo-angle": `${angle}deg`,
                            "--logo-glow": glow,
                            "--logo-depth": index % 2 === 0 ? 0.9 : -0.55,
                        } as CSSProperties
                    }
                >
                    <img
                        src={String(src)}
                        alt=""
                        width={96}
                        height={96}
                        draggable={false}
                        className="block aspect-square w-full object-contain"
                    />
                </span>
            ))}
        </div>
    );
}
