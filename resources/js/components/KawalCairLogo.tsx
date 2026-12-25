interface KawalCairLogoProps {
    variant?: 'on-dark' | 'adaptive';
}

const SHIELD_PATH =
    'M32 4.5L53.5 12.6C55.2 13.2 56.3 14.8 56.3 16.6V31.2C56.3 45.6 46 55.2 33.4 59.3C32.5 59.6 31.5 59.6 30.6 59.3C18 55.2 7.7 45.6 7.7 31.2V16.6C7.7 14.8 8.8 13.2 10.5 12.6L32 4.5Z';
const UPPER_WAVE_PATH = 'M16.5 31.2C21.5 25 27.2 25 32 30C36.8 35 42.3 34.2 47.5 24.4';
const LOWER_WAVE_PATH = 'M18.8 41.4C23.4 36 28.5 36 32.8 40.2C37.1 44.4 42 43.4 46 35.4';

export function KawalCairLogo({ variant = 'adaptive' }: KawalCairLogoProps) {
    if (variant === 'on-dark') {
        return (
            <div className="flex items-center gap-2.5 shrink-0">
                <svg width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
                    <path d={SHIELD_PATH} fill="#FAF8F3" />
                    <path
                        d={UPPER_WAVE_PATH}
                        stroke="#1F3D2B"
                        strokeWidth="6.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d={LOWER_WAVE_PATH}
                        stroke="#7C3AED"
                        strokeWidth="5.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                <span className="font-display text-[19px] font-extrabold tracking-[0.04em] uppercase text-brand-alabaster leading-none">
                    Kawal<span className="text-brand-purple-soft">Cair</span>
                </span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2.5 shrink-0">
            <svg width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
                <path d={SHIELD_PATH} className="fill-[#1F3D2B]" />
                <path
                    d={UPPER_WAVE_PATH}
                    className="stroke-[#E8DCC4]"
                    strokeWidth="6.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d={LOWER_WAVE_PATH}
                    className="stroke-[#8B5CF6]"
                    strokeWidth="5.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span className="font-display text-[19px] font-extrabold tracking-[0.04em] uppercase text-light-primary leading-none">
                Kawal<span className="text-light-secondary">Cair</span>
            </span>
        </div>
    );
}
