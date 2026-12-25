import { Link } from '@inertiajs/react';
import { useState } from 'react';

import type { ChannelFilter } from '../data/kawalcairStatic';
import { AppShell } from '../layouts/AppShell';

interface KpiItem {
    label: string;
    badge: string;
    badgeTone: 'healthy' | 'urgent' | 'warning';
    value: string;
    subtitle: string;
}

interface HitlQueueItem {
    id: number;
    gate_code: string;
    title: string;
    detail: string;
    sla: string;
}

interface DashboardProps {
    kpis: KpiItem[];
    chartPaths: Record<ChannelFilter, string>;
    hitlQueue: HitlQueueItem[];
    totalOrders: number;
    decemberOrders: number;
    anomalyCount: number;
}

const CHANNEL_TABS: { key: ChannelFilter; label: string }[] = [
    { key: 'all', label: 'Semua' },
    { key: 'shopee', label: 'Shopee' },
    { key: 'tiktok', label: 'TikTok' },
    { key: 'tokopedia', label: 'Tokopedia' },
];

const KPI_ICONS = ['verified_user', 'receipt_long', 'account_balance', 'trending_down'] as const;

function kpiTagClass(tone: 'healthy' | 'urgent' | 'warning'): string {
    if (tone === 'healthy') {
        return 'tag-healthy px-2.5 py-0.5 rounded-full font-mono text-[11px] text-light-on-healthy-soft whitespace-nowrap shrink-0';
    }
    if (tone === 'warning') {
        return 'tag-warning px-2.5 py-0.5 rounded-full font-mono text-[11px] text-light-on-warning-soft whitespace-nowrap shrink-0';
    }
    return 'tag-urgent px-2.5 py-0.5 rounded-full font-mono text-[11px] text-light-on-urgent-soft whitespace-nowrap shrink-0';
}

export default function Dashboard({
    kpis,
    chartPaths,
    hitlQueue,
    totalOrders,
    decemberOrders,
    anomalyCount,
}: DashboardProps) {
    const [selectedChannel, setSelectedChannel] = useState<ChannelFilter>('all');

    const linePath = chartPaths[selectedChannel] || 'M 10 155 L 710 155';
    const areaPath = `${linePath} L 710 180 L 10 180 Z`;

    const primaryKpi = kpis[0];
    const secondaryKpis = kpis.slice(1);

    return (
        <AppShell activeNav="dashboard" breadcrumb="Dashboard" showNotifications pendingCount={hitlQueue.length}>
            {/* Editorial Page Title */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-[#1F3D2B] leading-tight">
                        Ringkasan <span className="text-[#4A551F]">Pemulihan</span> Kas &amp; Pajak
                    </h1>
                    <p className="font-body text-body-sm xl:text-body-md text-[#1F3D2B]/78 mt-1">
                        {totalOrders} total order tersimpan ({decemberOrders} order Des 2026) · {anomalyCount} anomali
                        terdeteksi lintas Shopee, TikTok Shop, dan Tokopedia.
                    </p>
                </div>
                <Link href="/agent" className="credix-btn-purple w-fit shrink-0">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        play_arrow
                    </span>
                    <span>Jalankan Audit Harian</span>
                </Link>
            </div>

            {/* Credix Virtual Settlement Card + Soft Vertical Stat Cards */}
            <section
                aria-label="Indikator Utama"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.55fr_1fr_1fr_1fr] gap-4"
            >
                {primaryKpi && (
                    <div className="sm:col-span-2 xl:col-span-1 rounded-[24px] bg-gradient-to-br from-[#13261B] via-[#1F3D2B] to-[#2B533B] text-[#FAF8F3] p-6 flex flex-col justify-between min-h-[168px] relative overflow-hidden credix-shadow">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#ACBD5E]/25 blur-[40px]"
                        />
                        <div className="relative z-10 flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ACBD5E]">
                                {primaryKpi.label}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-mono text-[11px] font-semibold whitespace-nowrap shrink-0">
                                {primaryKpi.badge}
                            </span>
                        </div>
                        <p className="relative z-10 font-mono text-[28px] xl:text-[32px] font-bold text-[#FAF8F3] tabular-nums tracking-[-0.02em] mt-3">
                            {primaryKpi.value}
                        </p>
                        <div className="relative z-10 mt-3 pt-3 border-t border-[#E8DCC4]/20 flex items-center justify-between gap-2">
                            <span className="font-body text-[13px] text-[#E8DCC4]/90 truncate">
                                {primaryKpi.subtitle}
                            </span>
                            <span className="material-symbols-outlined text-[20px] text-[#ACBD5E]" aria-hidden="true">
                                contactless
                            </span>
                        </div>
                    </div>
                )}

                {secondaryKpis.map((kpi, idx) => (
                    <div
                        key={kpi.label}
                        className="rounded-[22px] bg-[#E8DCC4]/65 border border-[#1F3D2B]/12 p-5 flex flex-col justify-between gap-3 min-h-[168px]"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <div className="w-[38px] h-[38px] rounded-full bg-[#1F3D2B] text-[#E8DCC4] flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    {KPI_ICONS[idx + 1]}
                                </span>
                            </div>
                            <span className={kpiTagClass(kpi.badgeTone)}>{kpi.badge}</span>
                        </div>
                        <div>
                            <p className="font-label text-[11px] uppercase tracking-[0.04em] text-[#355240]">
                                {kpi.label}
                            </p>
                            <p className="font-mono text-[22px] font-bold text-[#1F3D2B] tabular-nums mt-0.5">
                                {kpi.value}
                            </p>
                        </div>
                        <p className="font-body text-[12.5px] text-[#1F3D2B]/78 leading-snug">{kpi.subtitle}</p>
                    </div>
                ))}
            </section>

            {/* 8/12 + 4/12 Asymmetric Middle Grid */}
            <section className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left 8/12: Live DB SVG Area Spline Chart */}
                <div className="lg:col-span-8 credix-card rounded-[24px] p-6 flex flex-col justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1F3D2B]/12 pb-3">
                        <div>
                            <h2 className="font-title text-headline-md font-semibold text-[#1F3D2B]">
                                Tren Pencairan Bersih Harian (14 Hari)
                            </h2>
                            <p className="font-body text-body-sm text-[#355240]">
                                Dihitung langsung dari tabel settlement_rows pada basis data MySQL
                            </p>
                        </div>
                        <div
                            className="flex items-center gap-1 bg-[#E8DCC4]/65 p-1 rounded-full self-start"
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
                                                ? 'px-3 py-1 rounded-full font-label text-label-sm font-semibold bg-[#ACBD5E] text-[#1F3D2B]'
                                                : 'px-3 py-1 rounded-full font-label text-label-sm text-[#355240]'
                                        }
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="w-full flex-1 flex flex-col justify-center gap-2 pt-2">
                        <svg
                            viewBox="0 0 720 190"
                            className="w-full h-60 xl:h-72"
                            preserveAspectRatio="none"
                            role="img"
                            aria-label="Grafik pencairan"
                        >
                            <defs>
                                <linearGradient id="kc-area" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ACBD5E" stopOpacity="0.3" />
                                    <stop offset="100%" stopColor="#ACBD5E" stopOpacity="0.01" />
                                </linearGradient>
                            </defs>
                            <line
                                x1="10"
                                y1="40"
                                x2="710"
                                y2="40"
                                stroke="currentColor"
                                strokeOpacity="0.08"
                                strokeDasharray="4 4"
                            />
                            <line
                                x1="10"
                                y1="100"
                                x2="710"
                                y2="100"
                                stroke="currentColor"
                                strokeOpacity="0.08"
                                strokeDasharray="4 4"
                            />
                            <line x1="10" y1="160" x2="710" y2="160" stroke="currentColor" strokeOpacity="0.12" />
                            <path d={areaPath} fill="url(#kc-area)" />
                            <path
                                d={linePath}
                                fill="none"
                                stroke="#6D7C30"
                                strokeWidth="3"
                                strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                                className=""
                            />
                        </svg>
                        <div className="flex items-center justify-between font-mono text-[11px] text-[#355240] px-1">
                            <span>H-13</span>
                            <span>H-10</span>
                            <span>H-7</span>
                            <span>H-4</span>
                            <span>Hari Ini</span>
                        </div>
                    </div>
                </div>

                {/* Right 4/12: Live HITL Queue */}
                <div className="lg:col-span-4 rounded-[24px] bg-[#E8DCC4]/75 border border-[#1F3D2B]/14 p-6 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between border-b border-[#1F3D2B]/14 pb-3">
                            <h2 className="font-title text-headline-md font-semibold text-[#1F3D2B]">
                                Antrean HITL Aktif
                            </h2>
                            <span className="font-mono text-mono-sm font-semibold text-[#4A551F] tabular-nums">
                                {hitlQueue.length} Gerbang
                            </span>
                        </div>

                        {hitlQueue.length === 0 ? (
                            <div className="rounded-[16px] bg-[#FAF8F3] p-4 text-center">
                                <p className="font-title text-label-lg font-semibold text-light-on-healthy-soft">
                                    Semua Gerbang Selesai
                                </p>
                                <p className="font-body text-body-sm text-[#355240] mt-1">
                                    Jalankan audit baru di Agent Command untuk membuat antrean baru.
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2.5">
                                {hitlQueue.map((item) => (
                                    <Link
                                        key={item.id}
                                        href="/approvals"
                                        className="rounded-[16px] bg-[#FAF8F3] border border-[#1F3D2B]/10 p-3.5 flex flex-col gap-1 hover:border-[#ACBD5E] transition-colors"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[11px] font-bold text-[#4A551F]">
                                                {item.gate_code}
                                            </span>
                                            <span className="tag-warning px-2 py-0.5 rounded-full font-mono text-[11px] text-light-on-warning-soft tabular-nums">
                                                SLA {item.sla}
                                            </span>
                                        </div>
                                        <p className="font-title text-label-lg font-semibold text-[#1F3D2B]">
                                            {item.title}
                                        </p>
                                        <p className="font-body text-body-sm text-[#355240]">{item.detail}</p>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <Link href="/approvals" className="credix-btn-solid w-full">
                        Buka Approval Inbox
                    </Link>
                </div>
            </section>
        </AppShell>
    );
}
