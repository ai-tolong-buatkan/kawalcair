interface KawalCairLogoProps {
    variant?: 'on-dark' | 'adaptive';
}

export function KawalCairLogo({ variant = 'adaptive' }: KawalCairLogoProps) {
    if (variant === 'on-dark') {
        return (
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md border border-brand-beige/25 bg-brand-white/10 flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                            d="M12 2.5L4.5 5.8V11.6C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.6V5.8L12 2.5Z"
                            stroke="#F5EFEB"
                            strokeWidth="1.6"
                        />
                        <path
                            d="M7.5 12.2C9.2 10.5 10.8 10.5 12 12.2C13.2 13.9 14.8 13.9 16.5 12.2"
                            stroke="#C8D9E6"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
                <span className="font-display text-headline-lg tracking-tight text-brand-beige">
                    Kawal
                    <span className="font-title text-headline-md font-semibold tracking-tight text-brand-sky">
                        Cair
                    </span>
                </span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2.5 px-1">
            <div className="w-7 h-7 rounded-md bg-light-primary dark:bg-dark-primary flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M12 2.5L4.5 5.8V11.6C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.6V5.8L12 2.5Z"
                        stroke="currentColor"
                        className="text-brand-beige dark:text-brand-navy"
                        strokeWidth="1.7"
                    />
                    <path
                        d="M7.5 12.2C9.2 10.5 10.8 10.5 12 12.2C13.2 13.9 14.8 13.9 16.5 12.2"
                        stroke="#C8D9E6"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                    />
                </svg>
            </div>
            <span className="font-display text-headline-lg tracking-tight text-light-primary dark:text-dark-primary leading-none">
                Kawal
                <span className="font-title text-headline-md font-semibold text-light-secondary dark:text-dark-secondary">
                    Cair
                </span>
            </span>
        </div>
    );
}
