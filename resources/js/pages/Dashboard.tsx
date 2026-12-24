import { Link } from '@inertiajs/react';
import { useState } from 'react';

import {
    DASHBOARD_CHART_PATHS,
    DASHBOARD_HITL_QUEUE,
    DASHBOARD_KPIS,
    type ChannelFilter,
} from '../data/kawalcairStatic';
import { AppShell } from '../layouts/AppShell';

const CHANNEL_TABS: { key: ChannelFilter; label: string }[] = [
    { key: 'all', label: 'Semua' },
    { key: 'shopee', label: 'Shopee' },
    { key: 'tiktok', label: 'TikTok' },
    { key: 'tokopedia', label: 'Tokopedia' },
];

function kpiTagClass(tone: 'healthy' | 'urgent' | 'warning'): string {
    if (tone === 'healthy') {
        return 'tag-healthy px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft dark:text-dark-healthy';
    }
    if (tone === 'warning') {
        return 'tag-warning px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-warning-soft dark:text-dark-warning';
    }
    return 'tag-urgent px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-urgent-soft dark:text-dark-urgent';
}

export default function Dashboard() {
    const [selectedChannel, setSelectedChannel] = useState<ChannelFilter>('all');

    const linePath = DASHBOARD_CHART_PATHS[selectedChannel];
    const areaPath = `${linePath} L 710 180 L 10 180 Z`;

    return (
        <AppShell activeNav="dashboard" breadcrumb="Dashboard" showNotifications>
            {/* Editorial Page Title */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary dark:text-dark-primary leading-tight">
                        Ringkasan <em className="italic text-light-secondary dark:text-dark-secondary">Pemulihan</em>{' '}
                        Kas &amp; Pajak
                    </h1>
                    <p className="font-body text-body-sm xl:text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted mt-0.5">
                        Periode 1–24 Des 2026 · 450 order teraudit lintas Shopee, TikTok Shop, dan Tokopedia.
                    </p>
                </div>
                <Link
                    href="/agent"
                    className="btn-arch-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label text-label-lg font-medium shrink-0 w-fit"
                >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        play_arrow
                    </span>
                    <span>Jalankan Audit Harian</span>
                </Link>
            </div>

            {/* 4-Column Hero Glass Strip with 1px Vertical Hairlines */}
            <section
                aria-label="Indikator Utama"
                className="optical-glass rounded-xl grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-light-primary/10 dark:divide-dark-primary/15"
            >
                {DASHBOARD_KPIS.map((kpi) => (
                    <div key={kpi.label} className="p-4 xl:p-5 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                {kpi.label}
                            </span>
                            <span className={kpiTagClass(kpi.badgeTone)}>{kpi.badge}</span>
                        </div>
                        <p className="font-mono text-mono-lg font-bold text-light-primary dark:text-dark-white tabular-nums">
                            {kpi.value}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            {kpi.subtitle}
                        </p>
                    </div>
                ))}
            </section>

            {/* 8/12 + 4/12 Asymmetric Middle Grid */}
            <section className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-stretch">
                {/* Left 8/12: SVG Area Spline Chart */}
                <div className="lg:col-span-8 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-light-primary/10 dark:border-dark-primary/15 pb-3">
                        <div>
                            <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                Tren Pemulihan &amp; Kebocoran Fee (14 Hari)
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                Perbandingan dana terpulihkan vs potensi selisih fee harian
                            </p>
                        </div>
                        <div
                            className="flex items-center gap-1 optical-well p-1 rounded-lg self-start"
                            id="channel-tabs"
                            role="group"
                            aria-label="Filter kanal grafik"
                        >
                            {CHANNEL_TABS.map((tab) => {
                                const isActive = tab.key === selectedChannel;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        aria-pressed={isActive}
                                        onClick={() => setSelectedChannel(tab.key)}
                                        className={
                                            isActive
                                                ? 'px-2.5 py-1 rounded-md font-label text-label-sm font-semibold bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                                                : 'px-2.5 py-1 rounded-md font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted'
                                        }
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="relative w-full h-44 xl:h-52">
                        <svg
                            viewBox="0 0 720 210"
                            className="w-full h-full overflow-visible"
                            role="img"
                            aria-label="Grafik tren pemulihan payout 14 hari"
                        >
                            <defs>
                                <linearGradient id="areaRecover" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#567C8D" stopOpacity="0.34" />
                                    <stop offset="100%" stopColor="#567C8D" stopOpacity="0.02" />
                                </linearGradient>
                            </defs>
                            {/* 1px Horizontal Swiss Gridlines */}
                            <line
                                x1="0"
                                y1="30"
                                x2="720"
                                y2="30"
                                stroke="currentColor"
                                className="text-light-primary/10 dark:text-dark-primary/15"
                                strokeWidth="1"
                            />
                            <line
                                x1="0"
                                y1="80"
                                x2="720"
                                y2="80"
                                stroke="currentColor"
                                className="text-light-primary/10 dark:text-dark-primary/15"
                                strokeWidth="1"
                            />
                            <line
                                x1="0"
                                y1="130"
                                x2="720"
                                y2="130"
                                stroke="currentColor"
                                className="text-light-primary/10 dark:text-dark-primary/15"
                                strokeWidth="1"
                            />
                            <line
                                x1="0"
                                y1="180"
                                x2="720"
                                y2="180"
                                stroke="currentColor"
                                className="text-light-primary/15 dark:text-dark-primary/20"
                                strokeWidth="1"
                            />

                            {/* Area Fill */}
                            <path d={areaPath} fill="url(#areaRecover)" />
                            {/* Primary Spline */}
                            <path d={linePath} fill="none" stroke="#567C8D" strokeWidth="2.2" strokeLinecap="round" />
                            {/* Leakage Baseline */}
                            <path
                                d="M 10 168 C 110 162, 190 148, 280 154 C 370 160, 450 138, 560 144 C 630 148, 680 136, 710 132"
                                fill="none"
                                stroke="#9B2C26"
                                strokeWidth="1.5"
                                strokeDasharray="4 4"
                            />

                            {/* Focus Point */}
                            <circle cx="590" cy="42" r="4.5" fill="#2F4156" stroke="#F5EFEB" strokeWidth="2" />
                            <text
                                x="10"
                                y="200"
                                className="fill-current text-light-on-surface-muted dark:text-dark-on-surface-muted font-mono text-[11px]"
                            >
                                11 Des
                            </text>
                            <text
                                x="235"
                                y="200"
                                className="fill-current text-light-on-surface-muted dark:text-dark-on-surface-muted font-mono text-[11px]"
                            >
                                15 Des
                            </text>
                            <text
                                x="465"
                                y="200"
                                className="fill-current text-light-on-surface-muted dark:text-dark-on-surface-muted font-mono text-[11px]"
                            >
                                20 Des
                            </text>
                            <text
                                x="675"
                                y="200"
                                className="fill-current text-light-on-surface-muted dark:text-dark-on-surface-muted font-mono text-[11px]"
                            >
                                24 Des
                            </text>
                        </svg>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-light-primary/10 dark:border-dark-primary/15 font-mono text-mono-sm">
                        <div className="flex items-center gap-5">
                            <span className="inline-flex items-center gap-2 text-light-primary dark:text-dark-primary">
                                <span className="w-3 h-0.5 bg-brand-teal inline-block" />
                                Dana Pulih: Rp 2.840.000
                            </span>
                            <span className="inline-flex items-center gap-2 text-light-urgent dark:text-dark-urgent">
                                <span className="w-3 h-0.5 border-t border-dashed border-light-urgent dark:border-dark-urgent inline-block" />
                                Selisih Terdeteksi: Rp 684.000
                            </span>
                        </div>
                        <span className="text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
                            Akurasi Rekonsiliasi: 99,8%
                        </span>
                    </div>
                </div>

                {/* Right 4/12: Deep Architectural Navy HITL Card */}
                <aside className="lg:col-span-4 optical-glass-navy rounded-xl p-5 text-brand-beige flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-mono-sm uppercase tracking-wider text-brand-sky">
                                HITL Governance
                            </span>
                            <span className="font-mono text-mono-sm text-brand-beige/80 tabular-nums">3 Antrean</span>
                        </div>
                        <h2 className="font-display text-headline-lg text-brand-beige leading-tight mt-0.5">
                            Menunggu <em className="italic text-brand-sky">Otorisasi</em> Anda
                        </h2>
                    </div>

                    <div className="flex flex-col divide-y divide-brand-beige/15">
                        {DASHBOARD_HITL_QUEUE.map((gate) => (
                            <div
                                key={gate.title}
                                className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                            >
                                <div>
                                    <p className="font-title text-title-md font-semibold text-brand-white">
                                        {gate.title}
                                    </p>
                                    <p className="font-body text-body-sm text-brand-beige/95 mt-0.5">{gate.detail}</p>
                                </div>
                                <span className="font-mono text-mono-sm text-brand-sky tabular-nums shrink-0">
                                    {gate.sla}
                                </span>
                            </div>
                        ))}
                    </div>

                    <Link
                        href="/approvals"
                        className="w-full py-2.5 px-4 rounded-lg bg-brand-beige text-brand-navy font-label text-label-lg font-semibold text-center hover:opacity-95 transition-opacity"
                    >
                        Tinjau di Approval Inbox
                    </Link>
                </aside>
            </section>

            {/* Bottom Monospace Deterministic Status Bar */}
            <footer className="optical-glass rounded-lg px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                <span>Mesin Audit: Aktif · Sinkronisasi Terakhir: 24 Des 2026 09:41 WIB</span>
                <span className="tabular-nums">SHA-256: 8f4c219a...e91a · 0% Halusinasi Angka</span>
            </footer>
        </AppShell>
    );
}
