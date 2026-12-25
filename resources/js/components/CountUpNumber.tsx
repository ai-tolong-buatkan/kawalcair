import { useEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '../hooks/useScrollMotion';

interface CountUpNumberProps {
    value: number;
    durationMs?: number;
    switchDurationMs?: number;
    prefix?: string;
    suffix?: string;
    decimals?: number;
    startWhenVisible?: boolean;
    className?: string;
}

function easeOutExpo(t: number): number {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function formatIndonesianNumber(val: number, decimals: number): string {
    if (decimals > 0) {
        const fixed = val.toFixed(decimals);
        const [intPart, decPart] = fixed.split('.');
        const grouped = Number(intPart).toLocaleString('id-ID');
        return `${grouped},${decPart}`;
    }
    return Math.round(val).toLocaleString('id-ID');
}

export function CountUpNumber({
    value,
    durationMs = 1150,
    switchDurationMs = 620,
    prefix = '',
    suffix = '',
    decimals = 0,
    startWhenVisible = true,
    className = '',
}: CountUpNumberProps) {
    const reduced = usePrefersReducedMotion();
    const spanRef = useRef<HTMLSpanElement | null>(null);
    const hasStartedRef = useRef<boolean>(reduced || !startWhenVisible);
    const currentValueRef = useRef<number>(reduced ? value : 0);
    const [started, setStarted] = useState<boolean>(reduced || !startWhenVisible);
    const [displayValue, setDisplayValue] = useState<number>(reduced ? value : 0);

    useEffect(() => {
        if (reduced || !startWhenVisible) {
            hasStartedRef.current = true;
            setStarted(true);
            return;
        }

        const node = spanRef.current;
        if (!node || typeof IntersectionObserver === 'undefined') {
            hasStartedRef.current = true;
            setStarted(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        hasStartedRef.current = true;
                        setStarted(true);
                        observer.disconnect();
                        break;
                    }
                }
            },
            { threshold: 0.15 },
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [reduced, startWhenVisible]);

    useEffect(() => {
        if (reduced) {
            currentValueRef.current = value;
            setDisplayValue(value);
            return;
        }

        if (!started) {
            return;
        }

        const from = currentValueRef.current;
        const to = value;
        if (Math.abs(to - from) < 0.0001) {
            setDisplayValue(to);
            return;
        }

        const animDuration = from === 0 ? durationMs : switchDurationMs;
        let rafId = 0;
        let startTime: number | null = null;

        const step = (timestamp: number) => {
            if (startTime === null) {
                startTime = timestamp;
            }
            const elapsed = timestamp - startTime;
            const progress = Math.min(1, elapsed / animDuration);
            const eased = easeOutExpo(progress);
            const nextVal = from + (to - from) * eased;
            currentValueRef.current = nextVal;
            setDisplayValue(nextVal);

            if (progress < 1) {
                rafId = window.requestAnimationFrame(step);
            } else {
                currentValueRef.current = to;
                setDisplayValue(to);
            }
        };

        rafId = window.requestAnimationFrame(step);
        return () => window.cancelAnimationFrame(rafId);
    }, [value, started, reduced, durationMs, switchDurationMs]);

    return (
        <span ref={spanRef} className={`tabular-nums ${className}`}>
            {prefix}
            {formatIndonesianNumber(displayValue, decimals)}
            {suffix}
        </span>
    );
}
