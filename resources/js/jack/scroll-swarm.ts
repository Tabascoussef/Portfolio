type Particle = {
    angle: number;
    distance: number;
    size: number;
    color: string;
    x: number;
    y: number;
};

const colors = ["#53c8f8", "#b393ff", "#f57cde", "#d7e2ea"];

export function createScrollSwarm(canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bursts: { target: Element; start: number; particles: Particle[] }[] = [];
    let frame = 0;

    const draw = (now: number) => {
        frame = 0;
        if (!context) return;

        const width = window.innerWidth;
        const height = window.innerHeight;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        if (
            canvas.width !== Math.round(width * ratio) ||
            canvas.height !== Math.round(height * ratio)
        ) {
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
        }

        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.clearRect(0, 0, width, height);
        if (reducedMotion.matches) {
            bursts.length = 0;
            return;
        }

        for (let index = bursts.length - 1; index >= 0; index--) {
            const { target, start, particles } = bursts[index];
            const progress = (now - start) / 720;
            const bounds = target.getBoundingClientRect();
            if (progress >= 1 || !bounds.width || !target.hasAttribute("data-scroll-revealed")) {
                bursts.splice(index, 1);
                continue;
            }

            const remaining = Math.max(0, 1 - progress);
            const travel = remaining ** 2;
            for (const particle of particles) {
                const angle = particle.angle + remaining * 1.8;
                const x =
                    bounds.left +
                    bounds.width * particle.x +
                    Math.cos(angle) * particle.distance * travel;
                const y =
                    bounds.top +
                    bounds.height * particle.y +
                    Math.sin(angle) * particle.distance * travel;
                context.globalAlpha = Math.min(1, progress * 7, remaining * 3) * 0.85;
                context.fillStyle = particle.color;
                context.fillRect(x, y, particle.size, particle.size);
            }
        }

        if (bursts.length) frame = window.requestAnimationFrame(draw);
    };

    return {
        rebuild(target: Element) {
            if (!context || reducedMotion.matches || bursts.length >= 14) return;

            const heading = target.getAttribute("data-scroll-reveal") === "heading";
            const particles = Array.from({ length: heading ? 24 : 12 }, (_, index): Particle => ({
                angle: Math.random() * Math.PI * 2,
                distance: 28 + Math.random() * (heading ? 128 : 88),
                size: 1 + Math.random() * 3,
                color: colors[index % colors.length],
                x: Math.random(),
                y: Math.random(),
            }));

            bursts.push({ target, start: performance.now(), particles });
            if (!frame) frame = window.requestAnimationFrame(draw);
        },
        dispose() {
            window.cancelAnimationFrame(frame);
            context?.clearRect(0, 0, canvas.width, canvas.height);
        },
    };
}
