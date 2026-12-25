interface KawalCairLogoProps {
    variant?: 'on-dark' | 'adaptive';
}

export function KawalCairLogo({ variant = 'adaptive' }: KawalCairLogoProps) {
    if (variant === 'on-dark') {
        return (
            <div className="flex items-center gap-2.5 shrink-0">
                <img
                    src="/images/brand/nusawache-icon-256.png"
                    alt=""
                    width={36}
                    height={36}
                    aria-hidden="true"
                    className="w-9 h-9 rounded-[10px] object-contain shrink-0 ring-1 ring-[#ACBD5E]/40"
                />
                <span className="font-display text-[19px] font-extrabold tracking-[0.04em] uppercase text-brand-alabaster leading-none">
                    Nusa<span className="text-[#ACBD5E]">wache</span>
                </span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2.5 shrink-0">
            <img
                src="/images/brand/nusawache-icon-256.png"
                alt=""
                width={36}
                height={36}
                aria-hidden="true"
                className="w-9 h-9 rounded-[10px] object-contain shrink-0"
            />
            <span className="font-display text-[19px] font-extrabold tracking-[0.04em] uppercase text-[#1F3D2B] leading-none">
                Nusa<span className="text-[#4A551F]">wache</span>
            </span>
        </div>
    );
}
