import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { CountUpNumber } from './CountUpNumber';
import { KawalCairLogo } from './KawalCairLogo';
import { LandingHeroBodySkeleton, LandingHeroPreviewSkeleton } from './PreviewSkeletons';

type SandboxTabKey = 'dashboard' | 'ingest' | 'agent' | 'approvals' | 'analytics' | 'audit';
type ChannelKey = 'all' | 'shopee' | 'tiktok' | 'tokopedia';

interface HeroSandboxPreviewProps {
    signedIn: boolean;
    aiEngineMode: 'gemini_live' | 'deterministic_fallback';
    ordersAudited: number;
    storesConnected: number;
    gatesEnforced: number;
    loading: boolean;
    reducedMotion: boolean;
    onEnterSandbox: () => void;
    entering: boolean;
}

const SIDEBAR_GROUPS: {
    label: string;
    items: { key: SandboxTabKey; label: string; icon: string; href: string; badge?: boolean }[];
}[] = [
    {
        label: 'Operasional',
        items: [
            { key: 'dashboard', label: 'Dashboard', icon: 'space_dashboard', href: '/dashboard' },
            { key: 'ingest', label: 'Impor & Vault', icon: 'inventory_2', href: '/ingest' },
            { key: 'agent', label: 'Agent Command', icon: 'terminal', href: '/agent' },
            { key: 'approvals', label: 'Approval Inbox', icon: 'verified_user', href: '/approvals', badge: true },
        ],
    },
    {
        label: 'Kepatuhan',
        items: [
            { key: 'analytics', label: 'Margin & COD Lab', icon: 'analytics', href: '/analytics' },
            { key: 'audit', label: 'Audit & Arsip', icon: 'history_edu', href: '/audit' },
        ],
    },
];

const CHANNEL_METRICS: Record<
    ChannelKey,
    { label: string; recovered: number; anomalies: number; urgent: number; path: string }
> = {
    all: {
        label: 'Semua Kanal',
        recovered: 3_676_095,
        anomalies: 48,
        urgent: 9,
        path: 'M 8 24 C 36 28, 52 94, 76 92 C 100 90, 114 66, 140 66 C 166 66, 180 94, 206 92 C 232 90, 246 66, 272 66 C 298 66, 312 94, 338 92 C 364 90, 380 68, 404 68 C 428 68, 446 92, 476 86',
    },
    shopee: {
        label: 'Shopee',
        recovered: 1_942_500,
        anomalies: 24,
        urgent: 5,
        path: 'M 8 34 C 42 40, 58 84, 86 82 C 114 80, 132 58, 162 60 C 192 62, 210 88, 242 84 C 274 80, 294 56, 326 60 C 358 64, 384 86, 418 76 C 446 68, 462 72, 476 68',
    },
    tiktok: {
        label: 'TikTok Shop',
        recovered: 1_128_095,
        anomalies: 15,
        urgent: 3,
        path: 'M 8 52 C 42 46, 66 96, 98 88 C 130 80, 154 48, 186 58 C 218 68, 242 96, 276 86 C 310 76, 338 54, 372 62 C 406 70, 440 88, 476 74',
    },
    tokopedia: {
        label: 'Tokopedia',
        recovered: 605_500,
        anomalies: 9,
        urgent: 1,
        path: 'M 8 68 C 44 64, 72 86, 108 82 C 144 78, 174 62, 210 68 C 246 74, 282 90, 318 82 C 354 74, 390 66, 428 72 C 452 76, 466 80, 476 78',
    },
};

const HITL_QUEUE = [
    {
        code: 'GATE_A',
        title: 'Sengketa Fee & COD (48 Order · Rp 3.676.095)',
        impact: 'Rp 3.676.095',
        sla: 'SLA 9j lagi',
    },
    {
        code: 'GATE_B',
        title: 'Koreksi Harga 3 SKU Margin Negatif',
        impact: 'Rp 46.150.571',
        sla: 'SLA 1j lagi',
    },
    {
        code: 'GATE_C',
        title: 'Kunci Pajak PMK 37/2025 (89,7% Kuota)',
        impact: 'Rp 174.530',
        sla: 'SLA 7j lagi',
    },
] as const;

const VAULT_EVIDENCE = [
    { id: 'SHP-8841', store: 'Shopee', note: 'Foto timbangan 420g vs tagihan 1.000g', status: 'SHA-256 Valid' },
    { id: 'TIK-3092', store: 'TikTok Shop', note: 'Bukti packing retur COD gagal kirim', status: 'Siap Banding' },
    { id: 'TKP-1174', store: 'Tokopedia', note: 'Tangkapan layar potongan kampanye ganda', status: 'SHA-256 Valid' },
] as const;

const AGENT_STEPS = [
    { tool: 'audit_settlement_discrepancy()', result: '48 order selisih ditemukan · Rp 3.676.095', state: 'Selesai' },
    { tool: 'check_pmk37_threshold()', result: 'Omzet Rp 448.320.000 · 89,7% batas bebas', state: 'Selesai' },
    { tool: 'calculate_sku_margin()', result: '3 SKU margin negatif · potensi Rp 46.150.571/bln', state: 'Jeda HITL' },
] as const;

const MARGIN_SKUS = [
    { sku: 'KWL-HOD-BLK', name: 'Hoodie Fleece Heavyweight', margin: '-4,2%', zone: 'Kritis' },
    { sku: 'KWL-TOT-SND', name: 'Canvas Tote Bag Sand', margin: '-1,8%', zone: 'Waspada' },
    { sku: 'KWL-CAP-FRS', name: 'Twill Cap Forest Edition', margin: '+1,5%', zone: 'Tipis' },
] as const;

const AUDIT_RECORDS = [
    { ref: 'AUD-2026-1201', actor: 'Owner', action: 'Impor 450 baris CSV multi-kanal', hash: '9f8e...c41b' },
    { ref: 'AUD-2026-1202', actor: 'Agent Rust', action: 'Terbitkan Gate A, B, dan C', hash: '3d21...a87e' },
    { ref: 'AUD-2026-1203', actor: 'Sistem', action: 'Kunci bukti timbangan Vault', hash: 'b74a...0e9d' },
] as const;

export function HeroSandboxPreview({
    signedIn,
    aiEngineMode,
    ordersAudited,
    storesConnected,
    gatesEnforced,
    loading,
    reducedMotion,
    onEnterSandbox,
    entering,
}: HeroSandboxPreviewProps) {
    const [activeTab, setActiveTab] = useState<SandboxTabKey>('dashboard');
    const [channel, setChannel] = useState<ChannelKey>('all');
    const [channelSwitching, setChannelSwitching] = useState(false);
    const switchTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (switchTimerRef.current !== null) {
                window.clearTimeout(switchTimerRef.current);
            }
        };
    }, []);

    const handleSelectChannel = (next: ChannelKey) => {
        if (next === channel) {
            return;
        }
        setChannel(next);
        if (reducedMotion) {
            return;
        }
        setChannelSwitching(true);
        if (switchTimerRef.current !== null) {
            window.clearTimeout(switchTimerRef.current);
        }
        switchTimerRef.current = window.setTimeout(() => {
            setChannelSwitching(false);
            switchTimerRef.current = null;
        }, 280);
    };

    const metric = CHANNEL_METRICS[channel];

    const renderActionLink = (href: string, label: string) => {
        if (signedIn) {
            return (
                <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-label text-[11.5px] font-semibold hover:bg-[#162E20] transition-colors whitespace-nowrap shrink-0"
                >
                    <span>{label}</span>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        arrow_forward
                    </span>
                </Link>
            );
        }
        return (
            <button
                type="button"
                disabled={entering}
                onClick={onEnterSandbox}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-label text-[11.5px] font-semibold hover:bg-[#162E20] transition-colors whitespace-nowrap shrink-0"
            >
                <span>{entering ? 'Memuat...' : label}</span>
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    arrow_forward
                </span>
            </button>
        );
    };

    if (loading) {
        return <LandingHeroPreviewSkeleton />;
    }

    return (
        <div className="kc-tab-enter rounded-[32px] bg-[#E8DCC4] credix-shadow overflow-hidden grid grid-cols-1 md:grid-cols-12 md:h-[510px]">
            {/* Left Sidebar matching real AppShell.tsx 1:1 — all 6 nav items clickable! */}
            <aside className="hidden md:flex md:col-span-3 bg-[#E8DCC4] p-4 flex-col justify-between gap-4">
                <div className="flex flex-col gap-3.5">
                    <div className="px-1.5 pt-1">
                        <KawalCairLogo variant="adaptive" />
                    </div>

                    <nav aria-label="Navigasi pratinjau sandbox" className="flex flex-col gap-3">
                        {SIDEBAR_GROUPS.map((group) => (
                            <div key={group.label} className="flex flex-col gap-1">
                                <span className="px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#355240]/80">
                                    {group.label}
                                </span>
                                {group.items.map((item) => {
                                    const active = activeTab === item.key;
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setActiveTab(item.key)}
                                            className={
                                                active
                                                    ? 'w-full px-3 py-2 rounded-full bg-white text-[#1F3D2B] font-label text-[12.5px] font-semibold flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(31,61,43,0.08)] transition-all'
                                                    : 'w-full px-3 py-1.5 rounded-full text-[#355240] hover:bg-white/55 hover:text-[#1F3D2B] font-label text-[12.5px] font-medium flex items-center justify-between gap-2 transition-colors'
                                            }
                                        >
                                            <span className="flex items-center gap-2 truncate">
                                                <span
                                                    className={`material-symbols-outlined text-[16px] shrink-0 ${
                                                        active ? 'text-[#4A551F]' : 'text-[#355240]'
                                                    }`}
                                                    aria-hidden="true"
                                                >
                                                    {item.icon}
                                                </span>
                                                <span className="truncate">{item.label}</span>
                                            </span>
                                            {item.badge && (
                                                <span className="px-1.5 py-0.5 rounded-full bg-[#ACBD5E] text-[#1F3D2B] font-mono text-[10px] leading-none shrink-0">
                                                    <CountUpNumber value={gatesEnforced} durationMs={750} />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                    </nav>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="px-2.5 py-1 rounded-full bg-[#EDF1DC] border border-[#4A551F]/18 font-mono text-[10px] font-semibold text-[#4A551F] text-center truncate">
                        {aiEngineMode === 'gemini_live' ? '● Gemini API Live' : '● Fallback Deterministik'}
                    </div>
                    <div className="flex items-center gap-2 px-1">
                        <span className="w-7 h-7 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-mono text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                            TF
                        </span>
                        <div className="min-w-0 leading-tight">
                            <p className="font-label text-[11px] font-semibold text-[#1F3D2B] truncate">
                                Toko Fesyen N...
                            </p>
                            <p className="font-mono text-[10px] text-[#355240]">{storesConnected} Toko Aktif</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Right Main Panel matching real AppShell Alabaster frame */}
            <div className="md:col-span-9 bg-[#FAF8F3] md:m-2.5 md:ml-0 md:rounded-[24px] md:border md:border-[#1F3D2B]/10 p-4 sm:p-5 flex flex-col gap-3.5 overflow-hidden">
                {/* Mobile Tab Row (clickable on small screens too) */}
                <div
                    className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1"
                    role="tablist"
                    aria-label="Navigasi pratinjau mobile"
                >
                    {SIDEBAR_GROUPS.flatMap((g) => g.items).map((item) => {
                        const active = activeTab === item.key;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveTab(item.key)}
                                className={
                                    active
                                        ? 'px-3 py-1.5 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-label text-[11.5px] font-semibold whitespace-nowrap shrink-0'
                                        : 'px-3 py-1.5 rounded-full bg-[#E8DCC4]/75 text-[#355240] font-label text-[11.5px] font-medium whitespace-nowrap shrink-0'
                                }
                            >
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                {/* Top Breadcrumb Bar matching Sandbox header */}
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1F3D2B]/10">
                    <span className="font-mono text-[11px] text-[#355240] truncate">
                        Nusawache /{' '}
                        <strong className="text-[#1F3D2B]">
                            {SIDEBAR_GROUPS.flatMap((g) => g.items).find((i) => i.key === activeTab)?.label}
                        </strong>
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-[#E8DCC4]/70 font-mono text-[10px] font-medium text-[#1F3D2B]">
                            {ordersAudited} order
                        </span>
                        {renderActionLink(
                            SIDEBAR_GROUPS.flatMap((g) => g.items).find((i) => i.key === activeTab)?.href ??
                                '/dashboard',
                            signedIn ? 'Buka Halaman' : 'Masuk Sandbox',
                        )}
                    </div>
                </div>

                {/* Dynamic View Content */}
                {activeTab === 'dashboard' && (
                    <div key="tab-dashboard" className="kc-tab-enter flex-1 flex flex-col gap-3 min-h-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-[17px] sm:text-[19px] font-bold text-[#1F3D2B] leading-tight">
                                Ringkasan <span className="text-[#4A551F]">Pemulihan</span> Kas &amp; Pajak
                            </h3>
                            <div
                                className="flex items-center gap-0.5 p-0.5 rounded-full bg-[#E8DCC4]/70 border border-[#1F3D2B]/12"
                                role="group"
                                aria-label="Filter kanal pratinjau dashboard"
                            >
                                {(['all', 'shopee', 'tiktok', 'tokopedia'] as ChannelKey[]).map((ch) => {
                                    const active = channel === ch;
                                    const label =
                                        ch === 'all'
                                            ? 'Semua'
                                            : ch === 'tiktok'
                                              ? 'TikTok'
                                              : ch.charAt(0).toUpperCase() + ch.slice(1);
                                    return (
                                        <button
                                            key={ch}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => handleSelectChannel(ch)}
                                            className={
                                                active
                                                    ? 'px-2.5 py-1 rounded-full bg-[#ACBD5E] text-[#1F3D2B] font-label text-[10.5px] font-semibold whitespace-nowrap'
                                                    : 'px-2.5 py-1 rounded-full font-label text-[10.5px] font-medium text-[#355240] hover:text-[#1F3D2B] whitespace-nowrap'
                                            }
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {channelSwitching ? (
                            <LandingHeroBodySkeleton />
                        ) : (
                            <div className="kc-tab-enter flex-1 flex flex-col gap-3 min-h-0">
                                {/* Exact 4 KPI Strip mirroring Sandbox Dashboard */}
                                <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5">
                                    <div className="col-span-2 sm:col-span-5 rounded-[16px] bg-gradient-to-br from-[#13261B] via-[#1F3D2B] to-[#2B533B] text-[#FAF8F3] p-3.5 flex flex-col justify-between">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[9.5px] uppercase tracking-[0.04em] text-[#ACBD5E]">
                                                Kas Terpulihkan
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-mono text-[9.5px] font-semibold">
                                                Siap Klaim
                                            </span>
                                        </div>
                                        <p className="font-mono text-[20px] font-bold tabular-nums mt-1.5">
                                            <CountUpNumber value={metric.recovered} prefix="Rp " durationMs={950} />
                                        </p>
                                        <p className="font-body text-[10.5px] text-[#E8DCC4]/88 mt-0.5">
                                            Potensi klaim dari {metric.anomalies} order selisih
                                        </p>
                                    </div>

                                    <div className="col-span-1 sm:col-span-2 rounded-[16px] bg-[#E8DCC4]/65 p-3 flex flex-col justify-between">
                                        <div className="flex items-center justify-between gap-1">
                                            <span className="w-6 h-6 rounded-full bg-[#1F3D2B] text-[#FAF8F3] inline-flex items-center justify-center shrink-0">
                                                <span
                                                    className="material-symbols-outlined text-[13px]"
                                                    aria-hidden="true"
                                                >
                                                    receipt_long
                                                </span>
                                            </span>
                                            <span className="tag-urgent px-1.5 py-0.5 rounded-full font-mono text-[9px] text-[#7A1F1A]">
                                                {metric.anomalies}
                                            </span>
                                        </div>
                                        <div className="mt-2">
                                            <p className="font-mono text-[9px] text-[#355240] uppercase">Tertahan</p>
                                            <p className="font-mono text-[12px] font-bold text-[#1F3D2B] truncate">
                                                {metric.urgent} SLA &lt;48j
                                            </p>
                                        </div>
                                    </div>

                                    <div className="col-span-1 sm:col-span-3 rounded-[16px] bg-[#E8DCC4]/65 p-3 flex flex-col justify-between">
                                        <div className="flex items-center justify-between gap-1">
                                            <span className="w-6 h-6 rounded-full bg-[#1F3D2B] text-[#FAF8F3] inline-flex items-center justify-center shrink-0">
                                                <span
                                                    className="material-symbols-outlined text-[13px]"
                                                    aria-hidden="true"
                                                >
                                                    account_balance
                                                </span>
                                            </span>
                                            <span className="tag-warning px-1.5 py-0.5 rounded-full font-mono text-[9px] text-[#613E0E]">
                                                Waspada
                                            </span>
                                        </div>
                                        <div className="mt-2">
                                            <p className="font-mono text-[9px] text-[#355240] uppercase">PMK 37/2025</p>
                                            <p className="font-mono text-[15px] font-bold text-[#1F3D2B] tabular-nums">
                                                <CountUpNumber value={89.7} decimals={1} suffix="%" durationMs={1000} />
                                            </p>
                                        </div>
                                    </div>

                                    <div className="col-span-2 sm:col-span-2 rounded-[16px] bg-[#E8DCC4]/65 p-3 flex flex-col justify-between">
                                        <div className="flex items-center justify-between gap-1">
                                            <span className="w-6 h-6 rounded-full bg-[#1F3D2B] text-[#FAF8F3] inline-flex items-center justify-center shrink-0">
                                                <span
                                                    className="material-symbols-outlined text-[13px]"
                                                    aria-hidden="true"
                                                >
                                                    trending_down
                                                </span>
                                            </span>
                                            <span className="tag-urgent px-1.5 py-0.5 rounded-full font-mono text-[9px] text-[#7A1F1A]">
                                                Kritis
                                            </span>
                                        </div>
                                        <div className="mt-2">
                                            <p className="font-mono text-[9px] text-[#355240] uppercase">SKU Rugi</p>
                                            <p className="font-mono text-[14px] font-bold text-[#1F3D2B]">3 SKU</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Lower Grid: Chart + Compact Antrean HITL Aktif mirroring Sandbox */}
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2.5 min-h-0">
                                    <div className="sm:col-span-8 rounded-[18px] bg-white border border-[#1F3D2B]/10 p-3.5 flex flex-col justify-between min-h-[175px]">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-label text-[11.5px] font-semibold text-[#1F3D2B]">
                                                Tren Pencairan Bersih Harian (14 Hari)
                                            </span>
                                            <span className="font-mono text-[10px] text-[#355240]">{metric.label}</span>
                                        </div>
                                        <svg
                                            viewBox="0 0 484 112"
                                            className="w-full h-[126px]"
                                            role="img"
                                            aria-label={`Grafik tren pencairan ${metric.label}`}
                                        >
                                            <defs>
                                                <linearGradient id="kc-hero-sandbox-grad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#ACBD5E" stopOpacity="0.32" />
                                                    <stop offset="100%" stopColor="#ACBD5E" stopOpacity="0.02" />
                                                </linearGradient>
                                            </defs>
                                            <path
                                                d={`${metric.path} L 476 108 L 8 108 Z`}
                                                fill="url(#kc-hero-sandbox-grad)"
                                            />
                                            <path
                                                d={metric.path}
                                                fill="none"
                                                stroke="#6D7C30"
                                                strokeWidth="2.5"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <div className="flex items-center justify-between font-mono text-[9.5px] text-[#355240]">
                                            <span>H-13</span>
                                            <span>H-7</span>
                                            <span>Hari Ini</span>
                                        </div>
                                    </div>

                                    <div className="sm:col-span-4 rounded-[18px] bg-[#E8DCC4]/65 p-3 flex flex-col justify-between gap-2">
                                        <div className="flex items-center justify-between">
                                            <span className="font-label text-[11.5px] font-semibold text-[#1F3D2B]">
                                                Antrean HITL
                                            </span>
                                            <span className="font-mono text-[10px] font-semibold text-[#4A551F]">
                                                {gatesEnforced} Gerbang
                                            </span>
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            {HITL_QUEUE.map((gate) => (
                                                <button
                                                    key={gate.code}
                                                    type="button"
                                                    onClick={() => setActiveTab('approvals')}
                                                    className="w-full text-left rounded-[10px] bg-white/92 hover:bg-white border border-[#1F3D2B]/10 px-2.5 py-1.5 transition-colors"
                                                >
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="font-mono text-[9.5px] font-bold text-[#4A551F]">
                                                            {gate.code}
                                                        </span>
                                                        <span className="font-mono text-[9px] text-[#355240]">
                                                            {gate.sla}
                                                        </span>
                                                    </div>
                                                    <p className="font-mono text-[10.5px] font-semibold text-[#1F3D2B] truncate mt-0.5">
                                                        {gate.impact}
                                                    </p>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'ingest' && (
                    <div key="tab-ingest" className="kc-tab-enter flex-1 flex flex-col gap-3">
                        <div>
                            <h3 className="font-display text-[18px] font-bold text-[#1F3D2B]">
                                Impor CSV &amp; <span className="text-[#4A551F]">Evidence Vault</span>
                            </h3>
                            <p className="font-body text-[12px] text-[#355240]">
                                Lampiran foto timbangan &amp; label resi terverifikasi hash SHA-256.
                            </p>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            {VAULT_EVIDENCE.map((item) => (
                                <div
                                    key={item.id}
                                    className="rounded-[14px] bg-[#E8DCC4]/55 border border-[#1F3D2B]/10 p-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="font-mono text-[11px] font-bold text-[#4A551F]">
                                            {item.id} · {item.store}
                                        </p>
                                        <p className="font-body text-[12.5px] text-[#1F3D2B] truncate">{item.note}</p>
                                    </div>
                                    <span className="tag-healthy px-2.5 py-0.5 rounded-full font-mono text-[10px] text-[#15473E] shrink-0">
                                        {item.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'agent' && (
                    <div key="tab-agent" className="kc-tab-enter flex-1 flex flex-col gap-3">
                        <div>
                            <h3 className="font-display text-[18px] font-bold text-[#1F3D2B]">
                                Agentic <span className="text-[#4A551F]">Command Center</span>
                            </h3>
                            <p className="font-body text-[12px] text-[#355240]">
                                Orkestrasi 6 tool Rust deterministik dengan jejak SSE langsung.
                            </p>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            {AGENT_STEPS.map((step) => (
                                <div
                                    key={step.tool}
                                    className="rounded-[14px] bg-[#1F3D2B] text-[#FAF8F3] p-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="font-mono text-[11.5px] font-bold text-[#ACBD5E] truncate">
                                            {step.tool}
                                        </p>
                                        <p className="font-body text-[12px] text-[#E8DCC4]/90 truncate mt-0.5">
                                            {step.result}
                                        </p>
                                    </div>
                                    <span className="px-2.5 py-0.5 rounded-full bg-white/12 font-mono text-[10px] text-[#FAF8F3] shrink-0">
                                        {step.state}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'approvals' && (
                    <div key="tab-approvals" className="kc-tab-enter flex-1 flex flex-col gap-3">
                        <div>
                            <h3 className="font-display text-[18px] font-bold text-[#1F3D2B]">
                                Approval Inbox · <span className="text-[#4A551F]">{gatesEnforced} Gerbang HITL</span>
                            </h3>
                            <p className="font-body text-[12px] text-[#355240]">
                                Seluruh aksi berisiko menunggu otorisasi manusia (RBAC 403 &amp; Idempoten 409).
                            </p>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            {HITL_QUEUE.map((gate) => (
                                <div
                                    key={gate.code}
                                    className="rounded-[14px] bg-white border border-[#1F3D2B]/14 p-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <span className="font-mono text-[10.5px] font-bold text-[#4A551F]">
                                            {gate.code} · {gate.sla}
                                        </span>
                                        <p className="font-label text-[12.5px] font-semibold text-[#1F3D2B] truncate">
                                            {gate.title}
                                        </p>
                                    </div>
                                    <span className="font-mono text-[12px] font-bold text-[#1F3D2B] shrink-0">
                                        {gate.impact}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'analytics' && (
                    <div key="tab-analytics" className="kc-tab-enter flex-1 flex flex-col gap-3">
                        <div>
                            <h3 className="font-display text-[18px] font-bold text-[#1F3D2B]">
                                Margin &amp; <span className="text-[#4A551F]">COD Lab</span>
                            </h3>
                            <p className="font-body text-[12px] text-[#355240]">
                                Deteksi 3 SKU margin negatif &amp; simulasi koreksi harga sebelum Gate B.
                            </p>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            {MARGIN_SKUS.map((item) => (
                                <div
                                    key={item.sku}
                                    className="rounded-[14px] bg-[#E8DCC4]/55 border border-[#1F3D2B]/10 p-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="font-mono text-[10.5px] text-[#355240]">{item.sku}</p>
                                        <p className="font-label text-[12.5px] font-semibold text-[#1F3D2B] truncate">
                                            {item.name}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="font-mono text-[12.5px] font-bold text-[#1F3D2B]">
                                            {item.margin}
                                        </span>
                                        <span className="tag-urgent px-2 py-0.5 rounded-full font-mono text-[10px] text-[#7A1F1A]">
                                            {item.zone}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'audit' && (
                    <div key="tab-audit" className="kc-tab-enter flex-1 flex flex-col gap-3">
                        <div>
                            <h3 className="font-display text-[18px] font-bold text-[#1F3D2B]">
                                Audit Trail &amp; <span className="text-[#4A551F]">Arsip SHA-256</span>
                            </h3>
                            <p className="font-body text-[12px] text-[#355240]">
                                Catatan append-only dan unduhan PDF Banding / CSV Coretax DJP.
                            </p>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            {AUDIT_RECORDS.map((row) => (
                                <div
                                    key={row.ref}
                                    className="rounded-[14px] bg-white border border-[#1F3D2B]/12 p-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="font-mono text-[10.5px] font-bold text-[#4A551F]">
                                            {row.ref} · {row.actor}
                                        </p>
                                        <p className="font-body text-[12.5px] text-[#1F3D2B] truncate">{row.action}</p>
                                    </div>
                                    <span className="font-mono text-[10.5px] text-[#355240] bg-[#E8DCC4]/60 px-2 py-0.5 rounded-full shrink-0">
                                        {row.hash}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
