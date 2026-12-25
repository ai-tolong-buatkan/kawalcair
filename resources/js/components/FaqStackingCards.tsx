import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '../hooks/useScrollMotion';

export interface FaqStackItem {
    q: string;
    a: string;
}

interface FaqStackingCardsProps {
    items: readonly FaqStackItem[];
    ctaTitle: string;
    ctaSubtitle?: string;
    ctaLabel: string;
    ctaBusy?: boolean;
    ctaBusyLabel?: string;
    onCtaClick: () => void;
    defaultOpenIndex?: number | null;
}

export function FaqStackingCards({
    items,
    ctaTitle,
    ctaSubtitle,
    ctaLabel,
    ctaBusy = false,
    ctaBusyLabel = 'Memuat...',
    onCtaClick,
    defaultOpenIndex = null,
}: FaqStackingCardsProps) {
    const reduced = usePrefersReducedMotion();
    const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
    const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
    const pendingAnchorRef = useRef<{ idx: number; beforeTop: number } | null>(null);

    const totalCards = items.length + 1;

    const handleToggleCard = (idx: number) => {
        const isClosing = openIndex === idx;
        const slotEl = slotRefs.current[idx];
        if (!isClosing && slotEl) {
            pendingAnchorRef.current = { idx, beforeTop: slotEl.getBoundingClientRect().top };
        } else {
            pendingAnchorRef.current = null;
        }
        setOpenIndex(isClosing ? null : idx);
    };

    // Preserve visual scroll position when an opened card switches from sticky -> relative so it never jumps under the cursor,
    // and gently scroll it into full view if its expanded answer sits near or below the viewport bottom.
    useLayoutEffect(() => {
        const anchor = pendingAnchorRef.current;
        if (!anchor || openIndex !== anchor.idx || typeof window === 'undefined') {
            return;
        }
        pendingAnchorRef.current = null;

        const slotEl = slotRefs.current[anchor.idx];
        if (!slotEl) {
            return;
        }

        const afterTop = slotEl.getBoundingClientRect().top;
        const jumpDelta = afterTop - anchor.beforeTop;
        if (Math.abs(jumpDelta) > 1) {
            window.scrollBy({ top: jumpDelta, behavior: 'instant' as ScrollBehavior });
        }

        const timer = window.setTimeout(() => {
            const rect = slotEl.getBoundingClientRect();
            const safeTop = 92;
            if (rect.top < safeTop) {
                slotEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
            } else if (rect.bottom > window.innerHeight - 20) {
                const shift = Math.min(rect.bottom - window.innerHeight + 28, rect.top - safeTop);
                if (shift > 8) {
                    window.scrollBy({ top: shift, behavior: reduced ? 'auto' : 'smooth' });
                }
            }
        }, 280);

        return () => window.clearTimeout(timer);
    }, [openIndex, reduced]);

    useEffect(() => {
        if (reduced || typeof window === 'undefined') {
            for (const el of cardRefs.current) {
                if (el) {
                    el.style.transform = '';
                }
            }
            return;
        }

        let rafId: number | null = null;

        const updateStackDepth = () => {
            rafId = null;
            const isMobile = window.innerWidth < 640;
            const baseTop = isMobile ? 82 : 96;
            const stepOffset = isMobile ? 10 : 18;

            const slotRects = slotRefs.current.map((slot) => (slot ? slot.getBoundingClientRect() : null));

            for (let i = 0; i < totalCards; i += 1) {
                const cardEl = cardRefs.current[i];
                const slotRect = slotRects[i];
                if (!cardEl || !slotRect) {
                    continue;
                }

                // Keep the expanded card crisp and flat at full scale so its answer stays fully legible.
                if (i === openIndex) {
                    cardEl.style.transform = '';
                    continue;
                }

                // Measure how many subsequent cards have climbed onto or over this card's pinned position.
                let depthSum = 0;
                const pinTop = baseTop + i * stepOffset;

                for (let j = i + 1; j < totalCards; j += 1) {
                    const nextRect = slotRects[j];
                    if (!nextRect) {
                        continue;
                    }
                    const nextPinTop = baseTop + j * stepOffset;
                    const travel = Math.max(120, slotRect.height + 20);
                    const raw = (nextPinTop + travel - nextRect.top) / travel;
                    const clamped = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
                    if (clamped > 0 && slotRect.top <= pinTop + 2) {
                        depthSum += clamped;
                    }
                }

                if (depthSum <= 0.001) {
                    cardEl.style.transform = '';
                } else {
                    const scale = Math.max(0.89, 1 - depthSum * 0.032);
                    const ty = -Math.min(18, depthSum * 5);
                    cardEl.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
                }
            }
        };

        const schedule = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(updateStackDepth);
            }
        };

        updateStackDepth();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });

        return () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, [reduced, totalCards, openIndex]);

    return (
        <div className="w-full max-w-[850px] mx-auto flex flex-col gap-[18px] sm:gap-[22px]">
            {items.map((item, idx) => {
                const isOpen = openIndex === idx;
                const numberLabel = String(idx + 1).padStart(2, '0');
                // When a card is expanded, let it scroll naturally in normal flow (non-sticky) so cards below never slice through its answer text.
                const shouldStick = !reduced && !isOpen;
                return (
                    <div
                        key={item.q}
                        ref={(el) => {
                            slotRefs.current[idx] = el;
                        }}
                        style={
                            shouldStick
                                ? {
                                      top: `calc(var(--kc-faq-base, 96px) + ${idx} * var(--kc-faq-step, 18px))`,
                                      zIndex: 10 + idx,
                                  }
                                : { zIndex: 10 + idx }
                        }
                        className={
                            shouldStick
                                ? 'kc-faq-stack-slot sticky scroll-mt-[96px]'
                                : 'kc-faq-stack-slot relative scroll-mt-[96px]'
                        }
                    >
                        <div
                            ref={(el) => {
                                cardRefs.current[idx] = el;
                            }}
                            className={`kc-faq-stack-card rounded-[16px] bg-[#E8DCC4] border ${
                                isOpen ? 'border-[#1F3D2B]/32' : 'border-[#1F3D2B]/14'
                            } shadow-[0_-6px_22px_rgba(31,61,43,0.06),0_12px_28px_rgba(31,61,43,0.09)] transition-[border-color,background-color] duration-300 overflow-hidden`}
                        >
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => handleToggleCard(idx)}
                                className="w-full p-[22px] sm:p-[32px] flex items-center justify-between gap-4 text-left"
                            >
                                <span className="flex items-start sm:items-center gap-3.5 sm:gap-5 min-w-0">
                                    <span className="font-mono text-[12px] sm:text-[13px] font-bold text-[#4A551F] shrink-0 pt-1 sm:pt-0 tabular-nums">
                                        {numberLabel}
                                    </span>
                                    <span className="font-display text-[18px] sm:text-[22px] font-medium leading-[1.3] text-[#1F3D2B]">
                                        {item.q}
                                    </span>
                                </span>
                                <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                    className={`shrink-0 text-[#1F3D2B] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                        isOpen ? 'rotate-[225deg]' : 'rotate-0'
                                    }`}
                                >
                                    <path
                                        d="M12 5V19M5 12H19"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </button>
                            <div className="credix-faq-content" data-open={isOpen ? 'true' : 'false'}>
                                <div className="credix-faq-inner">
                                    <p className="pl-[22px] sm:pl-[68px] pr-[22px] sm:pr-[32px] pb-[24px] sm:pb-[32px] font-body text-[16px] sm:text-[17px] leading-[1.6] text-[#1F3D2B]/84 max-w-[94%]">
                                        {item.a}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Final Deck Cap Card (CTA) */}
            <div
                ref={(el) => {
                    slotRefs.current[items.length] = el;
                }}
                style={
                    reduced
                        ? undefined
                        : {
                              top: `calc(var(--kc-faq-base, 96px) + ${items.length} * var(--kc-faq-step, 18px))`,
                              zIndex: 10 + items.length,
                          }
                }
                className={reduced ? 'relative' : 'kc-faq-stack-slot sticky'}
            >
                <div
                    ref={(el) => {
                        cardRefs.current[items.length] = el;
                    }}
                    className="kc-faq-stack-card rounded-[16px] bg-[#1F3D2B] text-[#FAF8F3] border border-[#E8DCC4]/20 shadow-[0_-6px_22px_rgba(19,38,27,0.14),0_14px_34px_rgba(19,38,27,0.2)] p-[22px] sm:p-[32px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                    <div>
                        <p className="font-display text-[20px] font-medium leading-[1.3] text-[#FAF8F3]">{ctaTitle}</p>
                        {ctaSubtitle && <p className="font-body text-[14.5px] text-[#E8DCC4]/88 mt-1">{ctaSubtitle}</p>}
                    </div>
                    <button type="button" disabled={ctaBusy} onClick={onCtaClick} className="credix-btn shrink-0">
                        {ctaBusy ? ctaBusyLabel : ctaLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
