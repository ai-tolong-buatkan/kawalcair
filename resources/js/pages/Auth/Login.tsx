import { Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { KawalCairLogo } from '../../components/KawalCairLogo';
import { LOGIN_PREVIEW_CHANNELS, SANDBOX_ROLE_CHIPS } from '../../data/kawalcairStatic';
import { SANDBOX_CHIP_TO_ROLE, useRbacRole } from '../../hooks/useRbacRole';
import { useTheme } from '../../hooks/useTheme';

export default function Login() {
    const { isDark, toggleTheme } = useTheme();
    const { setRole } = useRbacRole();

    const [email, setEmail] = useState('keuangan@fesyen-nusantara.id');
    const [password, setPassword] = useState('••••••••••••');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberSession, setRememberSession] = useState(true);
    const [selectedChip, setSelectedChip] = useState<(typeof SANDBOX_ROLE_CHIPS)[number]>('Owner');
    const [forgotNotice, setForgotNotice] = useState(false);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.visit('/dashboard');
    };

    const handleChipSelect = (chip: (typeof SANDBOX_ROLE_CHIPS)[number]) => {
        setSelectedChip(chip);
        setRole(SANDBOX_CHIP_TO_ROLE[chip]);
    };

    return (
        <div className="min-h-dvh flex flex-col lg:flex-row">
            {/* LEFT 56%: Deep Navy-Teal Atmospheric Editorial Stage */}
            <section className="relative lg:w-[56%] min-h-[440px] lg:min-h-dvh arch-navy-stage text-brand-beige flex flex-col justify-between p-6 sm:p-8 lg:px-14 lg:py-8 overflow-hidden">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 arch-grid-overlay" />

                <header className="relative z-10">
                    <KawalCairLogo variant="on-dark" />
                </header>

                <div className="relative z-10 max-w-xl my-auto py-4 flex flex-col gap-6 xl:gap-8">
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-brand-beige">
                        Kendali penuh atas <em className="italic text-brand-sky">setiap rupiah</em> pencairan, pajak,
                        dan margin.
                    </h1>

                    {/* Single Translucent Liquid-Glass Layered Preview Card */}
                    <div className="optical-glass-dark rounded-xl p-5 xl:p-6 flex flex-col gap-4">
                        <div className="flex items-center justify-between border-b border-brand-beige/15 pb-3">
                            <span className="font-label text-label-sm uppercase tracking-wider text-brand-sky">
                                Desember 2026 · Pemulihan Terdeteksi
                            </span>
                            <span className="font-mono text-mono-sm text-brand-beige tabular-nums">450 Order</span>
                        </div>

                        <div className="flex items-baseline justify-between gap-4">
                            <span className="font-mono text-display-lg-mobile text-brand-white tabular-nums tracking-tight">
                                Rp 2.840.000
                            </span>
                            <span className="font-mono text-mono-sm text-brand-sky tabular-nums">
                                +11,4% Margin Pulih
                            </span>
                        </div>

                        {/* Slim Horizontal Stacked Channel Bar */}
                        <div className="flex flex-col gap-2">
                            <div className="h-1.5 w-full rounded-full overflow-hidden flex bg-brand-white/10">
                                {LOGIN_PREVIEW_CHANNELS.map((channel) => (
                                    <div
                                        key={channel.name}
                                        className={`h-full ${channel.barClass} ${channel.widthClass}`}
                                    />
                                ))}
                            </div>
                            <div className="flex items-center justify-between font-mono text-mono-sm text-brand-beige">
                                {LOGIN_PREVIEW_CHANNELS.map((channel) => (
                                    <span key={channel.name}>
                                        {channel.name} {channel.share}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="pt-2.5 border-t border-brand-beige/15 font-mono text-mono-sm text-brand-beige tracking-tight">
                            PMK 37/2025 Verified · 3 Gerbang HITL · SHA-256
                        </div>
                    </div>
                </div>

                <footer className="relative z-10 font-mono text-mono-sm text-brand-beige/90">
                    Arsitektur Audit Deterministik · Tanpa Halusinasi Angka
                </footer>
            </section>

            {/* RIGHT 44%: Calm Warm Beige Frosted Glass Panel */}
            <main className="relative lg:w-[44%] lg:min-h-dvh aurora-panel-right flex flex-col justify-between p-6 sm:p-8 lg:px-14 lg:py-7">
                <div className="flex items-center justify-end">
                    <button
                        id="theme-toggle"
                        type="button"
                        aria-label="Ubah mode tampilan"
                        onClick={toggleTheme}
                        className="optical-well inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                    >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            {isDark ? 'light_mode' : 'dark_mode'}
                        </span>
                        <span>{isDark ? 'Terang' : 'Gelap'}</span>
                    </button>
                </div>

                <div className="max-w-md w-full mx-auto my-auto py-3 flex flex-col gap-4 xl:gap-5">
                    <div className="flex flex-col gap-1">
                        <h2 className="font-display text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                            Masuk ke Ruang Kendali
                        </h2>
                        <p className="font-body text-body-sm xl:text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            Kelola audit pencairan lintas marketplace dan otorisasi HITL dalam satu tempat.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                        <label htmlFor="login-email" className="flex flex-col gap-1">
                            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                Email Bisnis
                            </span>
                            <input
                                id="login-email"
                                name="email"
                                type="email"
                                autoComplete="username"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="nama@tokoanda.id"
                                required
                                className="optical-well w-full rounded-md px-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-muted/60 focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                            />
                        </label>

                        <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                                <label
                                    htmlFor="password-input"
                                    className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                                >
                                    Kata Sandi
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setForgotNotice((prev) => !prev)}
                                    className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
                                >
                                    Lupa sandi?
                                </button>
                            </div>
                            <div className="relative">
                                <input
                                    id="password-input"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    required
                                    className="optical-well w-full rounded-md pl-3.5 pr-10 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                                />
                                <button
                                    id="toggle-pw"
                                    type="button"
                                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                    aria-pressed={showPassword}
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-muted dark:text-dark-on-surface-muted"
                                >
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                        {showPassword ? 'visibility_off' : 'visibility'}
                                    </span>
                                </button>
                            </div>
                            {forgotNotice && (
                                <p
                                    role="status"
                                    className="font-body text-body-sm text-light-secondary dark:text-dark-secondary"
                                >
                                    Mode data statis aktif. Gunakan tombol Masuk atau Judge Sandbox di bawah.
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={rememberSession}
                                    onChange={(event) => setRememberSession(event.target.checked)}
                                    className="rounded-sm border-light-primary/30 text-light-primary focus:ring-light-secondary"
                                />
                                <span className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                    Ingat sesi 30 hari
                                </span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="btn-arch-primary w-full py-2 px-4 rounded-md font-label text-label-lg hover:opacity-95 transition-opacity duration-state-change"
                        >
                            Masuk
                        </button>

                        <Link
                            href="/dashboard"
                            className="optical-well w-full py-2 px-4 rounded-md inline-flex items-center justify-center gap-2.5 font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:opacity-90 transition-opacity duration-state-change"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                    fill="#4285F4"
                                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
                                />
                                <path
                                    fill="#34A853"
                                    d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.4 7.3 24 12 24z"
                                />
                                <path
                                    fill="#FBBC05"
                                    d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z"
                                />
                                <path
                                    fill="#EA4335"
                                    d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.2 2.6 1.2 6.6l4 3.1c1-2.9 3.7-4.9 6.8-4.9z"
                                />
                            </svg>
                            <span>Lanjutkan dengan Google</span>
                        </Link>
                    </form>
                </div>

                {/* Bottom Hairline Divider + Sleek Judge Sandbox Strip */}
                <footer className="max-w-md w-full mx-auto pt-4 border-t border-light-primary/15 dark:border-dark-primary/15 flex flex-col gap-3">
                    <div className="optical-well rounded-lg p-3.5 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                Akses Instan Judge Sandbox (450 Order)
                            </span>
                            <Link
                                href="/dashboard"
                                className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
                            >
                                Masuk Tanpa Akun →
                            </Link>
                        </div>
                        <div
                            className="grid grid-cols-4 gap-1 p-1 rounded-md bg-light-surface-muted/70 dark:bg-dark-surface-muted/70"
                            role="group"
                            aria-label="Pilih peran sandbox"
                        >
                            {SANDBOX_ROLE_CHIPS.map((chip) => {
                                const isActive = chip === selectedChip;
                                return (
                                    <button
                                        key={chip}
                                        type="button"
                                        aria-pressed={isActive}
                                        onClick={() => handleChipSelect(chip)}
                                        className={
                                            isActive
                                                ? 'py-1 rounded-sm bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm text-light-on-surface dark:text-dark-on-surface'
                                                : 'py-1 rounded-sm font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted'
                                        }
                                    >
                                        {chip}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <p className="text-center font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        Belum punya akun?{' '}
                        <Link
                            href="/register"
                            className="font-semibold text-light-primary dark:text-dark-primary hover:underline"
                        >
                            Daftar UMKM
                        </Link>
                    </p>
                </footer>
            </main>
        </div>
    );
}
