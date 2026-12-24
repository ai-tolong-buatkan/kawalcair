import { Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { KawalCairLogo } from '../../components/KawalCairLogo';
import { REGISTER_MARKETPLACES } from '../../data/kawalcairStatic';
import { useTheme } from '../../hooks/useTheme';

type TaxStatus = 'under_500m' | 'pkp_over_500m';

export default function Register() {
    const { isDark, toggleTheme } = useTheme();

    const [fullName, setFullName] = useState('Raka Pratama');
    const [email, setEmail] = useState('raka@fesyen-nusantara.id');
    const [password, setPassword] = useState('••••••••••••');
    const [businessName, setBusinessName] = useState('Toko Fesyen Nusantara');
    const [taxId, setTaxId] = useState('3273012405910004');
    const [taxStatus, setTaxStatus] = useState<TaxStatus>('under_500m');
    const [selectedChannels, setSelectedChannels] = useState<Record<string, boolean>>({
        shopee: true,
        tiktok: true,
        tokopedia: true,
    });

    const toggleChannel = (id: string) => {
        setSelectedChannels((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.visit('/dashboard');
    };

    return (
        <div className="min-h-dvh flex flex-col lg:flex-row">
            {/* LEFT 38%: Deep Navy-Teal Vertical Anchor Rail */}
            <aside className="lg:w-[38%] lg:min-h-dvh arch-navy-rail text-brand-beige flex flex-col justify-between p-6 sm:p-8 lg:px-12 lg:py-8 border-b lg:border-b-0 lg:border-r border-brand-beige/10">
                <div className="flex flex-col gap-8">
                    <Link href="/" className="w-fit">
                        <KawalCairLogo variant="on-dark" />
                    </Link>

                    {/* Serene 2-Step Vertical Progress Line */}
                    <div className="flex flex-col gap-0">
                        <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <span className="w-7 h-7 rounded-full border border-brand-sky bg-brand-sky/15 font-mono text-mono-sm text-brand-sky flex items-center justify-center">
                                    01
                                </span>
                                <span className="w-px h-10 bg-brand-beige/25" />
                            </div>
                            <div className="pb-4">
                                <p className="font-title text-title-md text-brand-beige">Akun &amp; Keamanan</p>
                                <p className="font-body text-body-sm text-brand-beige/90">
                                    Identitas pengelola dan otorisasi akses multi-peran.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <span className="w-7 h-7 rounded-full border border-brand-beige/40 bg-brand-white/10 font-mono text-mono-sm text-brand-beige flex items-center justify-center">
                                    02
                                </span>
                            </div>
                            <div>
                                <p className="font-title text-title-md text-brand-beige">Entitas Pajak PMK 37/2025</p>
                                <p className="font-body text-body-sm text-brand-beige/90">
                                    Pemantauan batas Rp500 Jt/thn dan integrasi kanal.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <blockquote className="pt-6 border-t border-brand-beige/15 flex flex-col gap-2">
                    <p className="font-display text-headline-md xl:text-headline-lg text-brand-beige leading-snug">
                        “Kecerdasan otonom yang bekerja di balik layar, namun{' '}
                        <em className="italic text-brand-sky">keputusan akhir</em> tetap berada di tangan Anda.”
                    </p>
                    <footer className="font-mono text-mono-sm text-brand-beige/90">
                        Prinsip Human-in-the-Loop · KawalCair
                    </footer>
                </blockquote>
            </aside>

            {/* RIGHT 62%: Spacious Warm Beige Frosted Glass Workspace */}
            <main className="lg:w-[62%] lg:min-h-dvh aurora-panel-right flex flex-col justify-between p-6 sm:p-8 lg:px-14 lg:py-5">
                <div className="flex items-center justify-between">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-primary dark:hover:text-dark-primary"
                    >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            arrow_back
                        </span>
                        <span>Kembali ke Masuk</span>
                    </Link>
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

                <div className="max-w-2xl w-full mx-auto my-auto py-2 flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                        <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-on-surface dark:text-dark-on-surface">
                            Aktivasi{' '}
                            <em className="italic text-light-secondary dark:text-dark-secondary">Entitas Usaha</em>
                        </h1>
                        <p className="font-body text-body-sm xl:text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            Lengkapi profil operasional untuk mengaktifkan audit pencairan dan pelindung pajak PMK
                            37/2025.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            <label htmlFor="reg-name" className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                    Nama Lengkap
                                </span>
                                <input
                                    id="reg-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    value={fullName}
                                    onChange={(event) => setFullName(event.target.value)}
                                    required
                                    className="optical-well rounded-md px-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                                />
                            </label>

                            <label htmlFor="reg-email" className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                    Email Bisnis
                                </span>
                                <input
                                    id="reg-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    required
                                    className="optical-well rounded-md px-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                                />
                            </label>

                            <label htmlFor="reg-password" className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                    Kata Sandi
                                </span>
                                <input
                                    id="reg-password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    required
                                    className="optical-well rounded-md px-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                                />
                            </label>

                            <label htmlFor="reg-entity" className="flex flex-col gap-1">
                                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                    Nama Entitas Usaha
                                </span>
                                <input
                                    id="reg-entity"
                                    name="entity_name"
                                    type="text"
                                    autoComplete="organization"
                                    value={businessName}
                                    onChange={(event) => setBusinessName(event.target.value)}
                                    required
                                    className="optical-well rounded-md px-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                                />
                            </label>

                            <label htmlFor="reg-npwp" className="flex flex-col gap-1 md:col-span-2">
                                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                    NIK / NPWP (Pelacakan Agregat Rp500 Jt/Thn)
                                </span>
                                <input
                                    id="reg-npwp"
                                    name="tax_id"
                                    type="text"
                                    inputMode="numeric"
                                    value={taxId}
                                    onChange={(event) => setTaxId(event.target.value)}
                                    required
                                    className="optical-well rounded-md px-3.5 py-2 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-secondary focus:ring-1 focus:ring-light-secondary"
                                />
                            </label>
                        </div>

                        {/* Segmented Glass Tax Status Toggle */}
                        <div className="flex flex-col gap-1.5">
                            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                Status Perpajakan (PMK 37/2025)
                            </span>
                            <div
                                className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-lg optical-well"
                                role="group"
                                aria-label="Status Perpajakan"
                            >
                                <button
                                    type="button"
                                    aria-pressed={taxStatus === 'under_500m'}
                                    onClick={() => setTaxStatus('under_500m')}
                                    className={
                                        taxStatus === 'under_500m'
                                            ? 'py-1.5 px-3 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-sm text-center'
                                            : 'py-1.5 px-3 rounded-md font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted text-center'
                                    }
                                >
                                    WP OP &lt;Rp500 Jt/thn
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={taxStatus === 'pkp_over_500m'}
                                    onClick={() => setTaxStatus('pkp_over_500m')}
                                    className={
                                        taxStatus === 'pkp_over_500m'
                                            ? 'py-1.5 px-3 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-sm text-center'
                                            : 'py-1.5 px-3 rounded-md font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted text-center'
                                    }
                                >
                                    PKP / &gt;Rp500 Jt
                                </button>
                            </div>
                        </div>

                        {/* 3 Tactile Minimal Glass Marketplace Selector Cards */}
                        <div className="flex flex-col gap-1.5">
                            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                Kanal Marketplace Aktif
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {REGISTER_MARKETPLACES.map((marketplace) => (
                                    <label
                                        key={marketplace.id}
                                        className="optical-well rounded-lg p-2.5 flex items-center justify-between cursor-pointer border-light-secondary dark:border-dark-secondary"
                                    >
                                        <div>
                                            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                                                {marketplace.name}
                                            </p>
                                            <p className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                                {marketplace.orders}
                                            </p>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={Boolean(selectedChannels[marketplace.id])}
                                            onChange={() => toggleChannel(marketplace.id)}
                                            className="rounded-sm border-light-primary/30 text-light-primary focus:ring-light-secondary"
                                        />
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-light-primary/10 dark:border-dark-primary/15">
                            <span className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                Asisten audit operasional dengan kendali penuh Human-in-the-Loop.
                            </span>
                            <button
                                type="submit"
                                className="btn-arch-primary px-6 py-2.5 rounded-md font-label text-label-lg whitespace-nowrap hover:opacity-95 transition-opacity duration-state-change"
                            >
                                Aktifkan Ruang Kendali
                            </button>
                        </div>
                    </form>
                </div>

                <div className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    KawalCair · Kepatuhan PMK 37/2025
                </div>
            </main>
        </div>
    );
}
