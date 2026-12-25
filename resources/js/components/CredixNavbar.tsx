import { Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { KawalCairLogo } from './KawalCairLogo';

export type PublicNavRoute = 'home' | 'features' | 'about' | 'blog' | 'contact' | 'login' | 'register';

interface CredixNavbarProps {
    mode?: 'hero-overlay' | 'solid';
    activeRoute?: PublicNavRoute;
    signedIn?: boolean;
    onEnterSandbox?: () => void;
    enteringSandbox?: boolean;
}

const NAV_LINKS: { label: string; href: string; match: PublicNavRoute }[] = [
    { label: 'Beranda', href: '/', match: 'home' },
    { label: 'Fitur', href: '/features', match: 'features' },
    { label: 'Tentang', href: '/about', match: 'about' },
    { label: 'Wawasan', href: '/blog', match: 'blog' },
    { label: 'Kontak', href: '/contact', match: 'contact' },
];

export function CredixNavbar({
    mode = 'solid',
    activeRoute = 'home',
    signedIn = false,
    onEnterSandbox,
    enteringSandbox = false,
}: CredixNavbarProps) {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [localEntering, setLocalEntering] = useState(false);

    useEffect(() => {
        if (mode === 'solid') {
            setScrolled(true);
            return;
        }
        const onScroll = () => setScrolled(window.scrollY > 36);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [mode]);

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [mobileOpen]);

    const isSolid = mode === 'solid' || scrolled || mobileOpen;
    const isBusy = enteringSandbox || localEntering;

    const triggerSandbox = () => {
        setMobileOpen(false);
        if (onEnterSandbox) {
            onEnterSandbox();
            return;
        }
        setLocalEntering(true);
        router.post('/sandbox/enter', { role: 'owner' }, { onFinish: () => setLocalEntering(false) });
    };

    const renderCta = (isMobile = false) => {
        const sizeClass = isMobile ? 'w-full max-w-[220px] justify-center' : '';
        if (signedIn) {
            return (
                <Link href="/dashboard" onClick={() => setMobileOpen(false)} className={`credix-btn ${sizeClass}`}>
                    Buka Dashboard
                </Link>
            );
        }
        if (activeRoute === 'login') {
            return (
                <Link href="/register" onClick={() => setMobileOpen(false)} className={`credix-btn ${sizeClass}`}>
                    Daftar UMKM
                </Link>
            );
        }
        return (
            <button type="button" disabled={isBusy} onClick={triggerSandbox} className={`credix-btn ${sizeClass}`}>
                {isBusy ? 'Memuat...' : 'Coba Sandbox'}
            </button>
        );
    };

    return (
        <header
            className={
                isSolid
                    ? 'fixed top-0 inset-x-0 z-50 h-[70px] bg-[#FAF8F3] border-b border-[#1F3D2B]/25 transition-colors duration-300'
                    : 'fixed top-0 inset-x-0 z-50 h-[70px] bg-white/[0.06] border-b border-white/[0.1] backdrop-blur-[10px] transition-colors duration-300'
            }
        >
            <div className="credix-container h-full flex items-center justify-between gap-4">
                <Link href="/" className="shrink-0">
                    <KawalCairLogo variant={isSolid ? 'adaptive' : 'on-dark'} />
                </Link>

                {/* Clean 5-page Credix Center Nav (no pill bg, no underline) */}
                <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-[8px]">
                    {NAV_LINKS.map((item) => {
                        const isCurrent = item.match === activeRoute;
                        const textClass = isSolid
                            ? isCurrent
                                ? 'text-[#1F3D2B] font-extrabold'
                                : 'text-[#1F3D2B]/78 font-normal hover:text-[#1F3D2B]'
                            : isCurrent
                              ? 'text-[#FAF8F3] font-extrabold'
                              : 'text-[#FAF8F3]/80 font-normal hover:text-[#FAF8F3]';

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={isCurrent ? 'page' : undefined}
                                className={`px-3.5 py-[8px] font-body text-[15px] leading-[1.2] tracking-[0.02em] transition-colors duration-250 whitespace-nowrap ${textClass}`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2.5 shrink-0">
                    {!signedIn && (
                        <Link
                            href="/login"
                            aria-current={activeRoute === 'login' ? 'page' : undefined}
                            className={
                                isSolid
                                    ? `hidden sm:inline-flex px-3 py-1.5 font-body text-[14.5px] whitespace-nowrap transition-colors ${
                                          activeRoute === 'login'
                                              ? 'font-extrabold text-[#1F3D2B]'
                                              : 'font-medium text-[#1F3D2B]/85 hover:text-[#6D28D9]'
                                      }`
                                    : 'hidden sm:inline-flex px-3 py-1.5 font-body text-[14.5px] font-medium text-[#FAF8F3]/92 hover:text-[#FAF8F3] whitespace-nowrap transition-colors'
                            }
                        >
                            Masuk
                        </Link>
                    )}

                    <div className="hidden lg:block">{renderCta(false)}</div>

                    <button
                        type="button"
                        aria-label="Toggle menu navigasi"
                        aria-expanded={mobileOpen}
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className={
                            mobileOpen
                                ? 'lg:hidden w-[44px] h-[44px] rounded-[8px] border-2 border-[#1F3D2B] inline-flex items-center justify-center text-[#1F3D2B]'
                                : isSolid
                                  ? 'lg:hidden w-[44px] h-[44px] rounded-[8px] border-2 border-transparent inline-flex items-center justify-center text-[#1F3D2B]'
                                  : 'lg:hidden w-[44px] h-[44px] rounded-[8px] border-2 border-transparent inline-flex items-center justify-center text-[#FAF8F3]'
                        }
                    >
                        <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                            {mobileOpen ? 'close' : 'menu'}
                        </span>
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <div className="lg:hidden fixed top-[70px] inset-x-0 bg-[#FAF8F3] border-b border-[#1F3D2B]/20 p-[27px] flex flex-col items-center gap-[20px] shadow-lg">
                    <nav aria-label="Navigasi Mobile" className="w-full flex flex-col items-center gap-[18px]">
                        {NAV_LINKS.map((item) => {
                            const isCurrent = item.match === activeRoute;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={isCurrent ? 'page' : undefined}
                                    onClick={() => setMobileOpen(false)}
                                    className={
                                        isCurrent
                                            ? 'font-body text-[16px] font-extrabold text-[#1F3D2B]'
                                            : 'font-body text-[16px] font-normal text-[#1F3D2B]/85'
                                    }
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                        {!signedIn && (
                            <Link
                                href="/login"
                                aria-current={activeRoute === 'login' ? 'page' : undefined}
                                onClick={() => setMobileOpen(false)}
                                className={
                                    activeRoute === 'login'
                                        ? 'font-body text-[16px] font-extrabold text-[#1F3D2B]'
                                        : 'font-body text-[16px] font-normal text-[#1F3D2B]/85'
                                }
                            >
                                Masuk
                            </Link>
                        )}
                    </nav>
                    <div className="pt-1 w-full flex justify-center">{renderCta(true)}</div>
                </div>
            )}
        </header>
    );
}
