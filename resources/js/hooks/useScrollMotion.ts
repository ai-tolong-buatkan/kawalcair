import { useEffect, useRef, useState, type RefObject } from 'react';

export function usePrefersReducedMotion(): boolean {
    const [reduced, setReduced] = useState<boolean>(() => {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return false;
        }
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return;
        }
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
        setReduced(mq.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    return reduced;
}

interface RevealOptions {
    threshold?: number;
    rootMargin?: string;
}

export function useInViewReveal<T extends HTMLElement>({
    threshold = 0.14,
    rootMargin = '0px 0px -60px 0px',
}: RevealOptions = {}): { ref: RefObject<T | null>; visible: boolean } {
    const ref = useRef<T | null>(null);
    const reduced = usePrefersReducedMotion();
    const [visible, setVisible] = useState<boolean>(reduced);

    useEffect(() => {
        if (reduced) {
            setVisible(true);
            return;
        }

        const node = ref.current;
        if (!node || typeof IntersectionObserver === 'undefined') {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setVisible(true);
                        observer.disconnect();
                        break;
                    }
                }
            },
            { threshold, rootMargin },
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [reduced, threshold, rootMargin]);

    return { ref, visible };
}

export type ScrubProgressMode = 'sticky-range' | 'enter-to-center';

interface ScrollScrubOptions {
    mode: ScrubProgressMode;
    /** Natural frequency of the critically damped spring (rad/s). Lower = silkier inertia (recommended: 5.5–9). */
    springOmega?: number;
    /** Offset from top of viewport where a sticky element pins (px, or responsive callback receiving viewport height). */
    stickyTopOffset?: number | ((viewportHeight: number) => number);
    /** Optional legacy alias kept for backwards compatibility. */
    damping?: number;
    /** Optional legacy alias for damping conversion. */
    lerpFactor?: number;
    minDesktopWidth?: number;
    onReset?: () => void;
}

export function clamp01(value: number): number {
    if (value <= 0) return 0;
    if (value >= 1) return 1;
    return value;
}

export function rangeProgress(progress: number, start: number, end: number): number {
    return clamp01((progress - start) / (end - start));
}

/** Quintic S-curve with zero velocity and zero acceleration at both endpoints. */
export function smootherstep(t: number): number {
    const x = clamp01(t);
    return x * x * x * (x * (x * 6 - 15) + 10);
}

/** Smooth cubic deceleration curve for reveals and entrances. */
export function easeOutCubic(t: number): number {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 3);
}

/** Smooth quartic deceleration curve for crisp settle without stiffness. */
export function easeOutQuart(t: number): number {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 4);
}

export function useScrollScrub(
    containerRef: RefObject<HTMLElement | null>,
    onFrame: (progress: number) => void,
    {
        mode,
        springOmega,
        stickyTopOffset = 0,
        damping,
        lerpFactor = 0.12,
        minDesktopWidth = 1024,
        onReset,
    }: ScrollScrubOptions,
): void {
    const reduced = usePrefersReducedMotion();
    const frameRef = useRef(onFrame);
    const resetRef = useRef(onReset);
    const stickyTopRef = useRef(stickyTopOffset);
    frameRef.current = onFrame;
    resetRef.current = onReset;
    stickyTopRef.current = stickyTopOffset;

    // Critically damped spring frequency (rad/s) for continuous velocity (zero wheel-notch jerk, zero overshoot).
    const omega = springOmega ?? damping ?? Math.max(4, Math.min(12, lerpFactor * 60));

    useEffect(() => {
        const container = containerRef.current;
        if (!container || typeof window === 'undefined') {
            return;
        }

        const computeTarget = (): number => {
            const rect = container.getBoundingClientRect();
            const vh = window.innerHeight || 900;

            if (mode === 'sticky-range') {
                const rawOffset = stickyTopRef.current;
                const resolvedTop = typeof rawOffset === 'function' ? rawOffset(vh) : rawOffset;
                const startOffset = resolvedTop - rect.top;
                const scrollable = Math.max(1, rect.height - Math.max(1, vh - resolvedTop));
                return clamp01(startOffset / scrollable);
            }

            // enter-to-center: 0 when section top hits viewport bottom, 1 when top nears viewport upper-third
            const travel = vh + Math.min(rect.height * 0.25, 220);
            return clamp01((vh - rect.top) / Math.max(1, travel));
        };

        let rafId: number | null = null;
        let lastTime = 0;
        let current = 0;
        let velocity = 0;
        let target = 0;
        const maxSubStep = 1 / 120;

        const isActive = () => !reduced && window.innerWidth >= minDesktopWidth;

        const tick = (now: number) => {
            if (!isActive()) {
                rafId = null;
                lastTime = 0;
                velocity = 0;
                resetRef.current?.();
                return;
            }

            let remaining = lastTime > 0 ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
            lastTime = now;

            while (remaining > 0) {
                const h = Math.min(remaining, maxSubStep);
                const accel = omega * omega * (target - current) - 2 * omega * velocity;
                velocity += accel * h;
                current += velocity * h;
                remaining -= h;
            }

            if (Math.abs(target - current) <= 0.0001 && Math.abs(velocity) <= 0.0004) {
                current = target;
                velocity = 0;
                frameRef.current(current);
                rafId = null;
                lastTime = 0;
                return;
            }

            frameRef.current(clamp01(current));
            rafId = window.requestAnimationFrame(tick);
        };

        const schedule = () => {
            if (!isActive()) {
                if (rafId !== null) {
                    window.cancelAnimationFrame(rafId);
                    rafId = null;
                    lastTime = 0;
                    velocity = 0;
                }
                resetRef.current?.();
                return;
            }
            target = computeTarget();
            if (rafId === null) {
                lastTime = 0;
                rafId = window.requestAnimationFrame(tick);
            }
        };

        if (!isActive()) {
            resetRef.current?.();
        } else {
            target = computeTarget();
            current = target;
            velocity = 0;
            frameRef.current(current);
        }

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });

        return () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, [containerRef, mode, omega, minDesktopWidth, reduced]);
}
