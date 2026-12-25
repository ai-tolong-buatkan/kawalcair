import { router } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { CountUpNumber } from '../components/CountUpNumber';
import { CredixCtaBanner } from '../components/CredixCtaBanner';
import { CredixFooter } from '../components/CredixFooter';
import { CredixNavbar } from '../components/CredixNavbar';
import { FaqStackingCards } from '../components/FaqStackingCards';
import { LandingHeroBodySkeleton, LandingHeroPreviewSkeleton } from '../components/PreviewSkeletons';
import {
    easeOutCubic,
    rangeProgress,
    smootherstep,
    useInViewReveal,
    usePrefersReducedMotion,
    useScrollScrub,
} from '../hooks/useScrollMotion';

interface LandingProps {
    signedIn: boolean;
    aiEngineMode: 'gemini_live' | 'deterministic_fallback';
    stats: {
        ordersAudited: number;
        storesConnected: number;
        gatesEnforced: number;
        coreFeatures: number;
        addonFeatures: number;
    };
}

interface RevealProps {
    variant?: 'up' | 'left' | 'right' | 'cta';
    delayMs?: number;
    className?: string;
    children: ReactNode;
}

function Reveal({ variant = 'up', delayMs = 0, className = '', children }: RevealProps) {
    const { ref, visible } = useInViewReveal<HTMLDivElement>();
    const variantClass =
        variant === 'left'
            ? 'kc-reveal-left'
            : variant === 'right'
              ? 'kc-reveal-right'
              : variant === 'cta'
                ? 'kc-reveal-cta'
                : 'kc-reveal-up';

    return (
        <div
            ref={ref}
            data-visible={visible ? 'true' : 'false'}
            style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
            className={`kc-reveal ${variantClass} ${className}`}
        >
            {children}
        </div>
    );
}

type PreviewChannel = 'all' | 'shopee' | 'tiktok' | 'tokopedia';
type WorkflowTabKey = 'ingest' | 'agent' | 'hitl' | 'execute';
type GateTabKey = 'GATE_A' | 'GATE_B' | 'GATE_C';

const HERO_CHANNEL_DATA: Record<
    PreviewChannel,
    { label: string; payout: number; orders: number; gap: number; taxPct: number; path: string; peakY: number }
> = {
    all: {
        label: 'Semua Kanal',
        payout: 284_650_000,
        orders: 450,
        gap: 4_572_500,
        taxPct: 89.7,
        path: 'M 8 118 C 52 108, 88 86, 134 90 C 180 94, 212 52, 260 56 C 308 60, 344 30, 396 26 C 430 23, 456 18, 476 14',
        peakY: 26,
    },
    shopee: {
        label: 'Shopee',
        payout: 141_200_000,
        orders: 225,
        gap: 2_184_000,
        taxPct: 89.7,
        path: 'M 8 122 C 52 114, 88 94, 134 96 C 180 98, 212 66, 260 68 C 308 70, 344 44, 396 38 C 430 34, 456 26, 476 22',
        peakY: 38,
    },
    tiktok: {
        label: 'TikTok Shop',
        payout: 94_800_000,
        orders: 135,
        gap: 1_498_500,
        taxPct: 89.7,
        path: 'M 8 112 C 52 102, 88 76, 134 80 C 180 84, 212 46, 260 50 C 308 54, 344 26, 396 22 C 430 20, 456 14, 476 10',
        peakY: 22,
    },
    tokopedia: {
        label: 'Tokopedia',
        payout: 48_650_000,
        orders: 90,
        gap: 890_000,
        taxPct: 89.7,
        path: 'M 8 128 C 52 122, 88 108, 134 106 C 180 104, 212 88, 260 84 C 308 80, 344 62, 396 54 C 430 48, 456 44, 476 38',
        peakY: 54,
    },
};

const MARQUEE_ITEMS = [
    { icon: 'storefront', name: 'Shopee Seller' },
    { icon: 'shopping_bag', name: 'TikTok Shop' },
    { icon: 'local_mall', name: 'Tokopedia' },
    { icon: 'account_balance', name: 'PMK 37/2025' },
    { icon: 'description', name: 'Coretax DJP' },
    { icon: 'neurology', name: 'Google Gemini' },
    { icon: 'lock', name: 'SHA-256 Audit' },
    { icon: 'memory', name: 'Laravel Rust' },
] as const;

const CORE_CAPABILITIES = [
    {
        code: 'F1',
        icon: 'upload_file',
        title: 'Ingestor CSV Multi-Kanal',
        desc: 'Pemetaan skema otomatis untuk mutasi Shopee, TikTok Shop, Tokopedia, dan e-Bupot secara idempoten.',
    },
    {
        code: 'F2',
        icon: 'receipt_long',
        title: 'Forensik Payout & COD',
        desc: 'Menangkap potongan admin berlebih, ongkir retur ganda, paket hilang, serta hitungan mundur SLA banding.',
    },
    {
        code: 'F3',
        icon: 'account_balance',
        title: 'Tax Guard PMK 37/2025',
        desc: 'Memisahkan DPP voucher toko dan platform, sekaligus memantau batas omzet Rp 500 juta lintas toko.',
    },
    {
        code: 'F4',
        icon: 'trending_down',
        title: 'Detektor Bleeding SKU',
        desc: 'Menghitung margin bersih riil per SKU setelah komisi afiliasi, iklan, dan cadangan retur COD.',
    },
    {
        code: 'F5',
        icon: 'terminal',
        title: 'Agent Command & Re-Plan',
        desc: 'Orkestrasi 6 tool calling deterministik melalui jejak SSE langsung dengan penyusunan ulang rencana otomatis.',
    },
    {
        code: 'F8',
        icon: 'history_edu',
        title: 'Buku Besar Audit SHA-256',
        desc: 'Seluruh langkah agen dan keputusan manusia dicatat append-only ber-hash SHA-256 yang tidak dapat diubah.',
    },
] as const;

const CAROUSEL_SLIDES = [
    {
        code: 'T1',
        archetype: 'photo' as const,
        icon: 'map',
        title: 'Heatmap COD Zona Merah',
        desc: 'Peta panas rasio retur gagal kirim per provinsi agar toko dapat membatasi COD pada wilayah berisiko tinggi.',
        metric: '6 Provinsi Terpantau',
    },
    {
        code: 'T2',
        archetype: 'sand' as const,
        icon: 'tune',
        title: 'Simulator Margin What-If',
        desc: 'Geser diskon promo, biaya admin, komisi afiliasi, dan subsidi ongkir untuk melihat titik impas per SKU.',
        metric: 'Real-Time Break-Even',
    },
    {
        code: 'T3',
        archetype: 'forest' as const,
        icon: 'photo_camera',
        title: 'Packing Evidence Vault',
        desc: 'Arsip foto timbangan dan label resi terenkripsi SHA-256 yang otomatis dilampirkan ke PDF Berkas Banding.',
        metric: 'SHA-256 Terverifikasi',
    },
    {
        code: 'T4',
        archetype: 'photo' as const,
        icon: 'notifications_active',
        title: 'Early-Warning Bot',
        desc: 'Notifikasi otomatis melalui Telegram, Webhook, atau Resend Email saat SLA < 24 jam atau kuota pajak >= 85%.',
        metric: 'Telegram · Email · Hook',
    },
    {
        code: 'T5',
        archetype: 'sand' as const,
        icon: 'science',
        title: 'Judge Sandbox & Fallback',
        desc: 'Simulasi instan 450 order realistis lintas kanal yang tetap berjalan stabil dengan mode deterministik.',
        metric: 'Siap Tanpa API Key',
    },
    {
        code: 'T6',
        archetype: 'forest' as const,
        icon: 'compare_arrows',
        title: 'Tariff Drift Watcher',
        desc: 'Mendeteksi kenaikan tarif biaya layanan marketplace antar bulan secara otomatis dari data mutasi historis.',
        metric: 'Pantau Nov vs Des',
    },
] as const;

const HITL_GATES: Record<
    GateTabKey,
    { code: string; label: string; impact: string; authority: string; summary: string; output: string }
> = {
    GATE_A: {
        code: 'Gate A',
        label: 'Banding Payout',
        impact: 'Rp 2.184.000',
        authority: 'Owner & Admin Keuangan',
        summary: 'Tinjau order selisih & bukti timbangan SHA-256 sebelum PDF resmi dibuat.',
        output: 'PDF Banding + Webhook',
    },
    GATE_B: {
        code: 'Gate B',
        label: 'Harga & COD',
        impact: '3 SKU Pulih',
        authority: 'Owner & Admin Keuangan',
        summary: 'Edit harga usulan atau tolak dengan catatan untuk memicu Adaptive Re-Plan.',
        output: 'Update sku_costs + Audit',
    },
    GATE_C: {
        code: 'Gate C',
        label: 'Kunci Coretax',
        impact: '89,7% Kuota',
        authority: 'Khusus Owner (HTTP 403)',
        summary: 'Validasi DPP voucher toko & kunci kertas kerja pajak PMK 37/2025.',
        output: 'CSV Coretax + PDF PPh 22',
    },
};

const WORKFLOW_TABS: Record<WorkflowTabKey, { label: string; desc: string; tools: string[]; icon: string }> = {
    ingest: {
        label: 'Ingesti',
        desc: 'Berkas CSV Shopee, TikTok Shop, dan Tokopedia dipetakan otomatis ke skema deterministik bersama bukti foto timbangan ber-hash SHA-256 dari Evidence Vault.',
        tools: ['parse_settlement_csv', 'sha256_hex'],
        icon: 'upload_file',
    },
    agent: {
        label: 'Orkestrasi',
        desc: 'Satu instruksi bahasa alami dipecah menjadi sub-task audit payout, pajak PMK 37/2025, dan ekonomi unit SKU dengan perhitungan presisi Rust.',
        tools: ['run_payout_forensics', 'audit_pmk37_tax'],
        icon: 'hub',
    },
    hitl: {
        label: 'Otorisasi',
        desc: 'Eksekusi dijeda di 3 gerbang persetujuan manusia. Anda dapat mengecualikan order, mengedit harga, atau menolak untuk memicu re-planning otomatis.',
        tools: ['signed_approval_token', 'rbac_policy'],
        icon: 'verified_user',
    },
    execute: {
        label: 'Eksekusi',
        desc: 'Setelah disetujui, sistem menerbitkan PDF Berkas Banding, CSV Coretax UTF-8 BOM, mengirim peringatan keluar, dan mengunci catatan audit SHA-256.',
        tools: ['build_pdf_document', 'build_coretax_csv'],
        icon: 'task_alt',
    },
};

const RBAC_CARDS = [
    {
        role: 'owner',
        icon: 'shield_person',
        title: 'Owner UMKM',
        scope: 'Akses Penuh 3 Gerbang',
        desc: 'Memegang otorisasi penuh atas banding payout, koreksi harga SKU, serta penguncian eksklusif dokumen pajak PMK 37/2025 di Gate C.',
    },
    {
        role: 'finance_admin',
        icon: 'account_balance_wallet',
        title: 'Admin Keuangan',
        scope: 'Gate A & B · Gate C Terkunci',
        desc: 'Mengunggah CSV mutasi, menjalankan agen audit, dan memproses Gate A/B. Akses penguncian Gate C otomatis diblokir backend (HTTP 403).',
    },
    {
        role: 'warehouse_admin',
        icon: 'inventory_2',
        title: 'Admin Gudang',
        scope: 'Fokus Evidence Vault',
        desc: 'Mengunggah foto timbangan dan label resi paket ber-hash SHA-256 sebagai bukti klaim. Diblokir dari eksekusi agen keuangan dan pajak.',
    },
    {
        role: 'accountant',
        icon: 'menu_book',
        title: 'Akuntan Eksternal',
        scope: 'Baca & Ekspor Rekonsiliasi',
        desc: 'Memeriksa jejak audit append-only, laporan selisih DPP PPh 22, dan mengunduh kertas kerja Coretax tanpa mengubah data operasional.',
    },
] as const;

const FAQ_ITEMS = [
    {
        q: 'Apakah KawalCair bisa dicoba langsung tanpa memasukkan API key AI?',
        a: 'Bisa. Saat GEMINI_API_KEY kosong, KawalCair berjalan otomatis dalam Deterministic Fallback Mode dengan dataset Judge Sandbox 450 order lintas Shopee, TikTok Shop, dan Tokopedia sehingga seluruh alur audit, 3 Gerbang HITL, hingga unduhan PDF/CSV langsung berfungsi.',
    },
    {
        q: 'Apa bedanya KawalCair dengan chatbot AI biasa?',
        a: 'KawalCair tidak hanya membalas teks. Sistem memproses berkas CSV, menghitung selisih rupiah di kode Rust, menautkan foto bukti SHA-256, menjeda eksekusi pada 3 Gerbang HITL, menerbitkan berkas PDF Banding dan CSV Coretax nyata, serta mengirim notifikasi Telegram/Webhook/Resend Email.',
    },
    {
        q: 'Bagaimana sistem mencegah agen mengubah harga atau dokumen pajak tanpa izin?',
        a: 'Setiap aksi berisiko tinggi dikunci oleh middleware backend menggunakan signed approval token, pengecekan peran RBAC (Gate C menolak peran selain Owner dengan HTTP 403), serta idempotency lock (HTTP 409) untuk mencegah eksekusi ganda.',
    },
    {
        q: 'Apakah laporan PMK 37/2025 di KawalCair menggantikan konsultan pajak resmi?',
        a: 'Tidak. KawalCair adalah alat bantu rekonsiliasi dan audit operasional untuk menyiapkan kertas kerja DPP PPh 22, memantau agregat omzet Rp 500 juta lintas toko, serta mengekspor CSV Coretax sebelum ditinjau oleh pemilik usaha atau akuntan berlisensi.',
    },
] as const;

export default function Landing({ signedIn, aiEngineMode, stats }: LandingProps) {
    const reducedMotion = usePrefersReducedMotion();
    const [heroEmail, setHeroEmail] = useState('');
    const [previewChannel, setPreviewChannel] = useState<PreviewChannel>('all');
    const [heroPreviewLoading, setHeroPreviewLoading] = useState(() => !reducedMotion);
    const [channelSwitching, setChannelSwitching] = useState(false);
    const channelTimerRef = useRef<number | null>(null);
    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        if (reducedMotion) {
            setHeroPreviewLoading(false);
            return;
        }
        const timer = window.setTimeout(() => setHeroPreviewLoading(false), 650);
        return () => window.clearTimeout(timer);
    }, [reducedMotion]);

    useEffect(() => {
        return () => {
            if (channelTimerRef.current !== null) {
                window.clearTimeout(channelTimerRef.current);
            }
        };
    }, []);

    const handleSelectPreviewChannel = (channel: PreviewChannel) => {
        if (channel === previewChannel) {
            return;
        }
        setPreviewChannel(channel);
        if (reducedMotion) {
            return;
        }
        setChannelSwitching(true);
        if (channelTimerRef.current !== null) {
            window.clearTimeout(channelTimerRef.current);
        }
        channelTimerRef.current = window.setTimeout(() => {
            setChannelSwitching(false);
            channelTimerRef.current = null;
        }, 320);
    };
    const GATE_KEYS: readonly GateTabKey[] = ['GATE_A', 'GATE_B', 'GATE_C'];
    const [activeGateTab, setActiveGateTab] = useState<GateTabKey>('GATE_A');
    const [gateMotion, setGateMotion] = useState<{ seq: number; dir: 1 | -1; jump: 1 | 2 }>({
        seq: 0,
        dir: 1,
        jump: 1,
    });

    const selectGateTab = (nextKey: GateTabKey) => {
        if (nextKey === activeGateTab) {
            return;
        }
        const prevIdx = GATE_KEYS.indexOf(activeGateTab);
        const nextIdx = GATE_KEYS.indexOf(nextKey);
        const delta = nextIdx - prevIdx;
        setActiveGateTab(nextKey);
        setGateMotion((prev) => ({
            seq: prev.seq + 1,
            dir: delta >= 0 ? 1 : -1,
            jump: Math.abs(delta) > 1 ? 2 : 1,
        }));
    };

    const activeGateIndex = GATE_KEYS.indexOf(activeGateTab);
    const WORKFLOW_KEYS: readonly WorkflowTabKey[] = ['ingest', 'agent', 'hitl', 'execute'];
    const [activeWorkflow, setActiveWorkflow] = useState<WorkflowTabKey>('ingest');
    const activeWorkflowIndex = WORKFLOW_KEYS.indexOf(activeWorkflow);
    const { ref: workflowStageRef, visible: workflowVisible } = useInViewReveal<HTMLDivElement>({
        threshold: 0.2,
    });
    const workflowTabRefs = useRef<Partial<Record<WorkflowTabKey, HTMLButtonElement | null>>>({});
    const [enteringRole, setEnteringRole] = useState<string | null>(null);

    const heroStageRef = useRef<HTMLDivElement | null>(null);
    const heroDashRef = useRef<HTMLDivElement | null>(null);
    const heroNarrativeRef = useRef<HTMLDivElement | null>(null);
    const heroGlowRef = useRef<HTMLDivElement | null>(null);
    const gateBandRef = useRef<HTMLElement | null>(null);
    const gateHeadingRef = useRef<HTMLHeadingElement | null>(null);
    const gateConsoleRef = useRef<HTMLDivElement | null>(null);
    const gateTabRefs = useRef<Partial<Record<GateTabKey, HTMLButtonElement | null>>>({});

    useScrollScrub(
        heroStageRef,
        (progress) => {
            // Smooth S-curve glide starting immediately as the sticky stage pins at 92px
            const dashRaw = rangeProgress(progress, 0.0, 0.84);
            const dashEase = smootherstep(dashRaw);

            // Subtle mid-flight elevation tilt for organic 3D weight
            const tiltArc = Math.sin(dashEase * Math.PI);

            // Narrative enters gently after the left edge begins receding back
            const textRaw = rangeProgress(progress, 0.22, 0.88);
            const textEase = easeOutCubic(textRaw);

            // Ambient violet glow swells softly behind the dashboard
            const glowEase = smootherstep(rangeProgress(progress, 0.08, 0.82));

            // origin-right + negative rotateY keeps the right edge anchored cleanly inside the viewport
            // while angling the left edge gracefully back toward the narrative text (original Credix direction).
            const txPct = dashEase * 9.5;
            const tyPx = tiltArc * -6;
            const rotY = dashEase * -20;
            const rotX = tiltArc * 2.5;
            const scale = 1 - dashEase * 0.18;

            if (heroDashRef.current) {
                heroDashRef.current.style.transform = `translate3d(${txPct.toFixed(4)}%, ${tyPx.toFixed(3)}px, 0) rotateX(${rotX.toFixed(4)}deg) rotateY(${rotY.toFixed(4)}deg) scale(${scale.toFixed(4)})`;
            }

            if (heroNarrativeRef.current) {
                const ntx = (1 - textEase) * -42;
                const nty = (1 - textEase) * 14;
                const nScale = 0.96 + textEase * 0.04;
                heroNarrativeRef.current.style.opacity = textEase.toFixed(4);
                heroNarrativeRef.current.style.transform = `translate3d(${ntx.toFixed(3)}px, calc(-50% + ${nty.toFixed(3)}px), 0) scale(${nScale.toFixed(4)})`;
                heroNarrativeRef.current.style.pointerEvents = textEase > 0.35 ? 'auto' : 'none';
            }

            if (heroGlowRef.current) {
                const gScale = 0.86 + glowEase * 0.18;
                const gTx = (1 - glowEase) * -26;
                heroGlowRef.current.style.opacity = (glowEase * 0.3).toFixed(4);
                heroGlowRef.current.style.transform = `translate3d(${gTx.toFixed(2)}px, -50%, 0) scale(${gScale.toFixed(4)})`;
            }
        },
        {
            mode: 'sticky-range',
            stickyTopOffset: (vh) => Math.max(92, vh * 0.5 - 215),
            springOmega: 6.2,
            onReset: () => {
                if (heroDashRef.current) heroDashRef.current.style.transform = '';
                if (heroNarrativeRef.current) {
                    heroNarrativeRef.current.style.opacity = '';
                    heroNarrativeRef.current.style.transform = '';
                    heroNarrativeRef.current.style.pointerEvents = '';
                }
                if (heroGlowRef.current) {
                    heroGlowRef.current.style.opacity = '';
                    heroGlowRef.current.style.transform = '';
                }
            },
        },
    );

    useScrollScrub(
        gateBandRef,
        (progress) => {
            // Exact Credix IX2 (.section.apple-watch-section) choreography:
            // Heading glides UP (+140px -> 0) while card glides DOWN (-100px -> 0) over 0% -> 55% of enter-to-center.
            const p = smootherstep(rangeProgress(progress, 0.0, 0.55));
            const headingY = (1 - p) * 140;
            const consoleY = (1 - p) * -100;
            if (gateHeadingRef.current) {
                gateHeadingRef.current.style.transform = `translate3d(0, ${headingY.toFixed(3)}px, 0)`;
            }
            if (gateConsoleRef.current) {
                gateConsoleRef.current.style.transform = `translate3d(0, ${consoleY.toFixed(3)}px, 0)`;
            }
        },
        {
            mode: 'enter-to-center',
            springOmega: 4.8,
            onReset: () => {
                if (gateHeadingRef.current) gateHeadingRef.current.style.transform = '';
                if (gateConsoleRef.current) gateConsoleRef.current.style.transform = '';
            },
        },
    );

    const enterSandbox = (role: string) => {
        setEnteringRole(role);
        router.post('/sandbox/enter', { role }, { onFinish: () => setEnteringRole(null) });
    };

    const goToRegister = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = heroEmail.trim();
        router.get(trimmed ? `/register?email=${encodeURIComponent(trimmed)}` : '/register');
    };

    const channelData = HERO_CHANNEL_DATA[previewChannel];
    const gateData = HITL_GATES[activeGateTab];
    const workflowData = WORKFLOW_TABS[activeWorkflow];

    const prevSlide = () => setActiveSlide((prev) => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
    const nextSlide = () => setActiveSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);

    return (
        <div className="min-h-dvh bg-[#FAF8F3] text-[#1F3D2B] font-body overflow-x-clip">
            <CredixNavbar
                mode="hero-overlay"
                activeRoute="home"
                signedIn={signedIn}
                onEnterSandbox={() => enterSandbox('owner')}
                enteringSandbox={enteringRole === 'owner'}
            />

            <main>
                {/* 1. Full-Bleed Photo Hero + Glass Pill Form + Sticky 3D Scrub Dashboard */}
                <section className="relative bg-[#152B1E] pt-[120px] sm:pt-[134px] pb-16 sm:pb-24 lg:pb-[210px] overflow-x-clip">
                    {/* Background Landscape Photo with Dark Readability Scrim */}
                    <img
                        src="/images/credix/hero-canopy.jpg"
                        alt=""
                        width={1600}
                        height={960}
                        fetchPriority="high"
                        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-75"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(180deg, rgba(19, 38, 27, 0.72) 0%, rgba(31, 61, 43, 0.54) 46%, rgba(19, 38, 27, 0.58) 76%, rgba(21, 43, 30, 0.26) 92%, rgba(21, 43, 30, 0.08) 100%)',
                        }}
                    />

                    <div className="credix-container relative z-10 flex flex-col items-center text-center">
                        <h1 className="mt-5 font-display text-[38px] sm:text-[54px] lg:text-[69px] font-bold tracking-[-0.03em] leading-[1.1] text-[#FAF8F3] max-w-[780px]">
                            <span className="kc-mask-line">
                                <span className="kc-mask-rise kc-mask-rise-1">Setiap Rupiah Diaudit.</span>
                            </span>{' '}
                            <span className="kc-mask-line">
                                <span className="kc-mask-rise kc-mask-rise-2">Setiap Keputusan</span>
                            </span>{' '}
                            <span className="kc-mask-line">
                                <span className="kc-mask-rise kc-mask-rise-3">Dikunci Anda.</span>
                            </span>
                        </h1>

                        <p className="kc-load-2 mt-5 font-body text-[16px] leading-[1.55] tracking-[0.02em] text-[#FAF8F3]/95 max-w-[610px]">
                            KawalCair memburu selisih ongkir retur COD, mengawal pajak PPh 22 PMK 37/2025 lintas toko,
                            dan menjaga margin bersih UMKM dengan 3 Gerbang Human-in-the-Loop.
                        </p>

                        {/* Exact Credix 500x52px Glass Pill Form */}
                        <form
                            onSubmit={goToRegister}
                            className="kc-load-3 mt-8 w-full max-w-[500px] relative flex items-center"
                        >
                            <label htmlFor="hero-email" className="sr-only">
                                Email bisnis untuk pendaftaran UMKM
                            </label>
                            <input
                                id="hero-email"
                                type="email"
                                value={heroEmail}
                                onChange={(e) => setHeroEmail(e.target.value)}
                                placeholder="email@usahaanda.id"
                                className="credix-input-glass w-full pr-[156px]"
                            />
                            <button type="submit" className="credix-btn absolute right-[4px] h-[43px] px-5 text-[14px]">
                                Daftar UMKM
                            </button>
                        </form>

                        <div className="kc-load-3 mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-[#E8DCC4]">
                            <button
                                type="button"
                                disabled={enteringRole !== null}
                                onClick={() => enterSandbox('owner')}
                                className="font-semibold text-[#FAF8F3] underline underline-offset-4 decoration-[#C4B5FD] hover:text-[#C4B5FD] transition-colors"
                            >
                                {enteringRole === 'owner'
                                    ? 'Menyiapkan 450 order...'
                                    : 'Masuk Judge Sandbox (450 Order) tanpa buat akun'}
                            </button>
                            <span aria-hidden="true" className="hidden sm:inline opacity-50">
                                ·
                            </span>
                            <span className="font-mono text-[12px] text-[#C4B5FD]">
                                {aiEngineMode === 'gemini_live'
                                    ? 'Engine: Gemini API Live'
                                    : 'Engine: Deterministic Fallback Siap Pakai'}
                            </span>
                        </div>

                        {/* Sticky 3D Scrub Stage (extended scroll distance for silky, unhurried glide) */}
                        <div
                            ref={heroStageRef}
                            className="relative mt-[53px] w-full max-w-[1220px] mx-auto lg:h-[1680px]"
                        >
                            <div className="lg:sticky lg:top-[max(92px,calc(50vh-215px))] w-full flex flex-col-reverse lg:block">
                                {/* Left Secondary Hero Narrative */}
                                <div
                                    ref={heroNarrativeRef}
                                    className="mt-6 lg:mt-0 lg:w-[33%] lg:max-w-[400px] lg:absolute lg:left-0 lg:top-1/2 z-20 text-left rounded-[24px] bg-[#13261B]/92 lg:bg-transparent border border-[#E8DCC4]/20 lg:border-0 p-6 lg:p-0 lg:opacity-0 lg:pointer-events-none lg:will-change-[transform,opacity]"
                                >
                                    <h2 className="font-display text-[28px] sm:text-[36px] lg:text-[42px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#FAF8F3]">
                                        Audit Kapan Saja, Keputusan Tetap Milik Anda
                                    </h2>
                                    <div className="h-px bg-[#E8DCC4]/30 my-4" />
                                    <p className="font-body text-[16px] leading-[1.55] text-[#E8DCC4]/95">
                                        Selisih fee, pajak PPh 22, dan margin SKU dihitung mesin Rust deterministik lalu
                                        dijeda pada 3 gerbang persetujuan sebelum dieksekusi permanen.
                                    </p>
                                    <div className="mt-6 flex flex-wrap items-center gap-4">
                                        <button
                                            type="button"
                                            disabled={enteringRole !== null}
                                            onClick={() => enterSandbox('owner')}
                                            className="credix-btn"
                                        >
                                            {enteringRole === 'owner' ? 'Memuat...' : 'Buka Agent Command'}
                                        </button>
                                        <a
                                            href="#gerbang"
                                            className="font-label text-[14px] font-semibold text-[#C4B5FD] underline underline-offset-4 hover:text-[#FAF8F3] transition-colors"
                                        >
                                            Lihat 3 Gerbang
                                        </a>
                                    </div>
                                </div>

                                <div
                                    aria-hidden="true"
                                    ref={heroGlowRef}
                                    className="pointer-events-none hidden lg:block absolute right-[6%] top-1/2 -translate-y-1/2 w-[520px] h-[380px] rounded-full bg-[#8B5CF6] blur-[110px] opacity-0 z-0 will-change-[transform,opacity]"
                                />

                                <div
                                    className="kc-load-4 w-full relative z-10"
                                    style={{ perspective: '2000px', perspectiveOrigin: '50% 50%' }}
                                >
                                    <div
                                        ref={heroDashRef}
                                        className="mx-auto w-full max-w-[1140px] rounded-[36px] credix-bezel text-left origin-right will-change-transform [backface-visibility:hidden]"
                                    >
                                        {heroPreviewLoading ? (
                                            <LandingHeroPreviewSkeleton />
                                        ) : (
                                            <div className="kc-tab-enter rounded-[32px] bg-[#FAF8F3] credix-shadow overflow-hidden grid grid-cols-1 md:grid-cols-12">
                                                {/* Mock Left Sidebar */}
                                                <div className="hidden md:flex md:col-span-3 bg-[#E8DCC4]/65 border-r border-[#1F3D2B]/12 p-5 flex-col justify-between gap-6">
                                                    <div className="flex flex-col gap-5">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-display text-[14px] font-extrabold uppercase tracking-[0.04em] text-[#1F3D2B]">
                                                                KawalCair
                                                            </span>
                                                            <span className="px-2 py-0.5 rounded-full bg-[#EDE9FE] font-mono text-[10px] font-semibold text-[#6D28D9]">
                                                                Sandbox
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-col gap-1.5 font-label text-[13px]">
                                                            <div className="px-3 py-2 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-semibold flex items-center gap-2">
                                                                <span
                                                                    className="material-symbols-outlined text-[16px] text-[#C4B5FD]"
                                                                    aria-hidden="true"
                                                                >
                                                                    space_dashboard
                                                                </span>
                                                                Ringkasan Kas
                                                            </div>
                                                            <div className="px-3 py-2 rounded-full text-[#355240] flex items-center gap-2">
                                                                <span
                                                                    className="material-symbols-outlined text-[16px]"
                                                                    aria-hidden="true"
                                                                >
                                                                    inventory_2
                                                                </span>
                                                                Evidence Vault
                                                            </div>
                                                            <div className="px-3 py-2 rounded-full text-[#355240] flex items-center gap-2">
                                                                <span
                                                                    className="material-symbols-outlined text-[16px]"
                                                                    aria-hidden="true"
                                                                >
                                                                    terminal
                                                                </span>
                                                                Agent Trace
                                                            </div>
                                                            <div className="px-3 py-2 rounded-full text-[#355240] flex items-center justify-between gap-2">
                                                                <span className="flex items-center gap-2">
                                                                    <span
                                                                        className="material-symbols-outlined text-[16px]"
                                                                        aria-hidden="true"
                                                                    >
                                                                        verified_user
                                                                    </span>
                                                                    Approval HITL
                                                                </span>
                                                                <span className="px-1.5 py-0.5 rounded-full bg-[#7C3AED] text-white font-mono text-[10px]">
                                                                    <CountUpNumber
                                                                        value={stats.gatesEnforced}
                                                                        durationMs={800}
                                                                    />
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="rounded-[18px] bg-[#1F3D2B] p-4 text-[#FAF8F3]">
                                                        <p className="font-mono text-[11px] text-[#C4B5FD]">
                                                            PMK 37/2025
                                                        </p>
                                                        <p className="font-mono text-[20px] font-bold mt-1 tabular-nums">
                                                            <CountUpNumber
                                                                value={channelData.taxPct}
                                                                decimals={1}
                                                                suffix="%"
                                                                durationMs={1200}
                                                            />
                                                        </p>
                                                        <div className="mt-2 h-1.5 rounded-full bg-white/15 overflow-hidden">
                                                            <div className="h-full w-[90%] rounded-full bg-[#C4B5FD]" />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Mock Right Main (Credix Virtual Card + Upcoming + Chart) */}
                                                <div className="md:col-span-9 p-5 sm:p-7 flex flex-col gap-5">
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <div>
                                                            <p className="font-label text-[12px] text-[#355240]">
                                                                Pratinjau Dataset Sandbox · {channelData.label}
                                                            </p>
                                                            <p className="font-mono text-[24px] sm:text-[28px] font-bold text-[#1F3D2B] tabular-nums tracking-[-0.02em]">
                                                                <CountUpNumber
                                                                    value={channelData.payout}
                                                                    prefix="Rp "
                                                                    durationMs={1250}
                                                                />
                                                            </p>
                                                        </div>
                                                        <div
                                                            className="flex items-center gap-0.5 sm:gap-1 p-1 rounded-full bg-[#E8DCC4]/75 border border-[#1F3D2B]/14 max-w-full overflow-x-auto"
                                                            role="group"
                                                            aria-label="Filter kanal pratinjau dashboard"
                                                        >
                                                            {(
                                                                [
                                                                    'all',
                                                                    'shopee',
                                                                    'tiktok',
                                                                    'tokopedia',
                                                                ] as PreviewChannel[]
                                                            ).map((ch) => {
                                                                const active = previewChannel === ch;
                                                                const text =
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
                                                                        onClick={() => handleSelectPreviewChannel(ch)}
                                                                        className={
                                                                            active
                                                                                ? 'px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#7C3AED] text-white font-label text-[11.5px] sm:text-[12px] font-semibold whitespace-nowrap shrink-0'
                                                                                : 'px-2.5 sm:px-3.5 py-1.5 rounded-full font-label text-[11.5px] sm:text-[12px] font-medium text-[#355240] hover:text-[#1F3D2B] whitespace-nowrap shrink-0'
                                                                        }
                                                                    >
                                                                        {text}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>

                                                    {channelSwitching ? (
                                                        <LandingHeroBodySkeleton />
                                                    ) : (
                                                        <div className="kc-tab-enter flex flex-col gap-5">
                                                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                                                <div className="sm:col-span-6 rounded-[20px] bg-gradient-to-br from-[#1F3D2B] via-[#1F3D2B] to-[#2B533B] text-[#FAF8F3] p-4 flex flex-col justify-between min-h-[116px] relative overflow-hidden">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-mono text-[11px] text-[#C4B5FD]">
                                                                            KLAIM SIAP AJUKAN
                                                                        </span>
                                                                        <span
                                                                            className="material-symbols-outlined text-[18px] text-[#E8DCC4]"
                                                                            aria-hidden="true"
                                                                        >
                                                                            verified_user
                                                                        </span>
                                                                    </div>
                                                                    <p className="font-mono text-[22px] font-bold tabular-nums mt-2">
                                                                        <CountUpNumber
                                                                            value={channelData.gap}
                                                                            prefix="Rp "
                                                                            durationMs={1150}
                                                                        />
                                                                    </p>
                                                                    <p className="font-mono text-[11px] text-[#E8DCC4]/85">
                                                                        <CountUpNumber
                                                                            value={
                                                                                previewChannel === 'all'
                                                                                    ? stats.ordersAudited
                                                                                    : channelData.orders
                                                                            }
                                                                            suffix=" order"
                                                                            durationMs={1000}
                                                                        />{' '}
                                                                        ·{' '}
                                                                        <CountUpNumber
                                                                            value={stats.storesConnected}
                                                                            suffix=" toko aktif"
                                                                            durationMs={850}
                                                                        />
                                                                    </p>
                                                                </div>
                                                                <div className="sm:col-span-3 rounded-[20px] bg-[#E8DCC4]/75 p-4 flex flex-col justify-between min-h-[116px]">
                                                                    <div className="w-8 h-8 rounded-full bg-[#1F3D2B] text-[#E8DCC4] flex items-center justify-center">
                                                                        <span
                                                                            className="material-symbols-outlined text-[16px]"
                                                                            aria-hidden="true"
                                                                        >
                                                                            gavel
                                                                        </span>
                                                                    </div>
                                                                    <div>
                                                                        <p className="font-label text-[11px] text-[#355240]">
                                                                            Gerbang HITL
                                                                        </p>
                                                                        <p className="font-mono text-[18px] font-bold text-[#1F3D2B] tabular-nums">
                                                                            <CountUpNumber
                                                                                value={stats.gatesEnforced}
                                                                                suffix=" Aktif"
                                                                                durationMs={850}
                                                                            />
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <div className="sm:col-span-3 rounded-[20px] bg-[#E8DCC4]/75 p-4 flex flex-col justify-between min-h-[116px]">
                                                                    <div className="w-8 h-8 rounded-full bg-[#7C3AED] text-white flex items-center justify-center">
                                                                        <span
                                                                            className="material-symbols-outlined text-[16px]"
                                                                            aria-hidden="true"
                                                                        >
                                                                            balance
                                                                        </span>
                                                                    </div>
                                                                    <div>
                                                                        <p className="font-label text-[11px] text-[#355240]">
                                                                            Status Pajak
                                                                        </p>
                                                                        <p className="font-mono text-[18px] font-bold text-[#6D28D9] tabular-nums">
                                                                            <CountUpNumber
                                                                                value={channelData.taxPct}
                                                                                decimals={1}
                                                                                suffix="%"
                                                                                durationMs={1200}
                                                                            />
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="rounded-[20px] bg-white border border-[#1F3D2B]/12 p-4">
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <span className="font-label text-[12px] font-semibold text-[#1F3D2B]">
                                                                        Tren Pencairan Bersih 14 Hari
                                                                    </span>
                                                                    <span className="px-2.5 py-0.5 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-mono text-[11px] font-semibold">
                                                                        <CountUpNumber
                                                                            value={channelData.payout}
                                                                            prefix="Rp "
                                                                            durationMs={1250}
                                                                        />
                                                                    </span>
                                                                </div>
                                                                <svg
                                                                    viewBox="0 0 484 140"
                                                                    className="w-full h-[148px] sm:h-[176px]"
                                                                    role="img"
                                                                    aria-label={`Grafik tren pencairan ${channelData.label}`}
                                                                >
                                                                    <defs>
                                                                        <linearGradient
                                                                            id="kc-landing-purple"
                                                                            x1="0"
                                                                            y1="0"
                                                                            x2="0"
                                                                            y2="1"
                                                                        >
                                                                            <stop
                                                                                offset="0%"
                                                                                stopColor="#8B5CF6"
                                                                                stopOpacity="0.3"
                                                                            />
                                                                            <stop
                                                                                offset="100%"
                                                                                stopColor="#8B5CF6"
                                                                                stopOpacity="0.02"
                                                                            />
                                                                        </linearGradient>
                                                                    </defs>
                                                                    <line
                                                                        x1="8"
                                                                        y1="36"
                                                                        x2="476"
                                                                        y2="36"
                                                                        stroke="currentColor"
                                                                        strokeOpacity="0.08"
                                                                        strokeDasharray="4 4"
                                                                    />
                                                                    <line
                                                                        x1="8"
                                                                        y1="82"
                                                                        x2="476"
                                                                        y2="82"
                                                                        stroke="currentColor"
                                                                        strokeOpacity="0.08"
                                                                        strokeDasharray="4 4"
                                                                    />
                                                                    <line
                                                                        x1="8"
                                                                        y1="128"
                                                                        x2="476"
                                                                        y2="128"
                                                                        stroke="currentColor"
                                                                        strokeOpacity="0.14"
                                                                    />
                                                                    <path
                                                                        d={`${channelData.path} L 476 132 L 8 132 Z`}
                                                                        fill="url(#kc-landing-purple)"
                                                                    />
                                                                    <path
                                                                        d={channelData.path}
                                                                        fill="none"
                                                                        stroke="#8B5CF6"
                                                                        strokeWidth="3"
                                                                        strokeLinecap="round"
                                                                    />
                                                                    <circle
                                                                        cx="396"
                                                                        cy={channelData.peakY}
                                                                        r="5.5"
                                                                        fill="#1F3D2B"
                                                                        stroke="#C4B5FD"
                                                                        strokeWidth="2.5"
                                                                    />
                                                                </svg>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 -bottom-px h-[260px] sm:h-[380px] credix-hero-fade"
                    />
                </section>

                {/* 2. Continuous Ecosystem Logo Marquee (Credix Style) */}
                <section aria-label="Ekosistem yang Didukung" className="py-10 sm:py-12">
                    <div className="credix-container">
                        <div className="relative overflow-hidden py-2">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-[100px] credix-fade-left z-10"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-[100px] credix-fade-right z-10"
                            />
                            <div className="credix-marquee-track">
                                {MARQUEE_ITEMS.map((item) => (
                                    <div
                                        key={`a-${item.name}`}
                                        className="flex items-center gap-2.5 px-8 text-[#1F3D2B]/70 font-display text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap"
                                    >
                                        <span
                                            className="material-symbols-outlined text-[22px] text-[#6D28D9]"
                                            aria-hidden="true"
                                        >
                                            {item.icon}
                                        </span>
                                        <span>{item.name}</span>
                                    </div>
                                ))}
                                <div className="credix-marquee-dup flex items-center" aria-hidden="true">
                                    {MARQUEE_ITEMS.map((item) => (
                                        <div
                                            key={`b-${item.name}`}
                                            className="flex items-center gap-2.5 px-8 text-[#1F3D2B]/70 font-display text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap"
                                        >
                                            <span
                                                className="material-symbols-outlined text-[22px] text-[#6D28D9]"
                                                aria-hidden="true"
                                            >
                                                {item.icon}
                                            </span>
                                            <span>{item.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="credix-line mt-8" />
                    </div>
                </section>

                {/* 3. Features 3x2 Cardless Icon Grid (Exact Credix Spacing & Tag Pill) */}
                <section id="fitur" className="py-[68px] scroll-mt-20">
                    <div className="credix-container flex flex-col gap-[40px]">
                        <div className="flex flex-col items-center text-center gap-[9px]">
                            <span className="credix-tag">Fitur Inti</span>
                            <h2 className="font-display text-[32px] sm:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1F3D2B] max-w-[760px]">
                                Audit Pencairan yang Jelas, Akurat, dan Terkendali
                            </h2>
                            <p className="font-body text-[16px] leading-[1.5] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[540px]">
                                Enam modul inti KawalCair memproses perhitungan rupiah secara deterministik di backend
                                Rust sebelum meminta persetujuan akhir Anda.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[40px]">
                            {CORE_CAPABILITIES.map((item, idx) => (
                                <Reveal
                                    key={item.code}
                                    variant="up"
                                    delayMs={(idx % 3) * 60}
                                    className="flex flex-col items-center text-center gap-[12px]"
                                >
                                    <div className="w-[52px] h-[52px] rounded-full bg-[#E8DCC4] flex items-center justify-center text-[#1F3D2B]">
                                        <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                                            {item.icon}
                                        </span>
                                    </div>
                                    <h3 className="font-display text-[24px] sm:text-[26px] font-medium leading-[1.2] text-[#1F3D2B]">
                                        {item.title}
                                    </h3>
                                    <p className="font-body text-[16px] leading-[1.5] tracking-[0.015em] text-[#1F3D2B]/80 max-w-[34ch]">
                                        {item.desc}
                                    </p>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 4. Why Us — 2 Alternating Editorial Photo + Text Rows */}
                <section id="keunggulan" className="py-[68px] scroll-mt-20">
                    <div className="credix-container flex flex-col gap-[48px]">
                        <div className="flex flex-col items-center text-center gap-[9px]">
                            <span className="credix-tag">Mengapa KawalCair</span>
                            <h2 className="font-display text-[32px] sm:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1F3D2B] max-w-[780px]">
                                Bukan Sekadar Chatbot, Setiap Klaim Didukung Bukti
                            </h2>
                            <p className="font-body text-[16px] leading-[1.5] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[540px]">
                                Menghubungkan bukti fisik gudang dan kepatuhan pajak PMK 37/2025 langsung ke keputusan
                                keuangan harian UMKM.
                            </p>
                        </div>

                        <div className="flex flex-col gap-[48px] sm:gap-[64px]">
                            {/* Row 1 */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-x-[120px] items-center">
                                <Reveal variant="up" className="flex flex-col gap-[16px] max-w-[470px]">
                                    <h3 className="font-display text-[30px] sm:text-[42px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1F3D2B]">
                                        Bukti Packing Tertaut Otomatis ke Berkas Banding
                                    </h3>
                                    <p className="font-body text-[16px] leading-[1.55] tracking-[0.02em] text-[#1F3D2B]/80">
                                        Ketika ongkir atau potongan berat membengkak, KawalCair menautkan foto timbangan
                                        dari Evidence Vault beserta hash SHA-256 langsung ke lampiran PDF Berkas
                                        Banding.
                                    </p>
                                </Reveal>

                                <Reveal
                                    variant="right"
                                    className="relative aspect-[547/554] w-full max-w-[547px] lg:ml-auto rounded-[32px] overflow-hidden credix-shadow bg-[#1F3D2B]"
                                >
                                    <img
                                        src="/images/credix/umkm-packing.jpg"
                                        alt="Meja packing UMKM dengan kotak paket rapi dan timbangan digital"
                                        loading="lazy"
                                        width={800}
                                        height={800}
                                        className="w-full h-full object-cover"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0"
                                        style={{
                                            background:
                                                'linear-gradient(0deg, rgba(31, 61, 43, 0.94) 0%, rgba(31, 61, 43, 0) 46%)',
                                        }}
                                    />
                                    <div className="absolute inset-x-0 bottom-0 p-[32px] sm:p-[42px]">
                                        <h4 className="font-display text-[26px] sm:text-[32px] font-medium leading-[1.2] text-[#FAF8F3]">
                                            Sederhana namun dapat diaudit
                                        </h4>
                                    </div>
                                </Reveal>
                            </div>

                            {/* Row 2 */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-x-[120px] items-center">
                                <Reveal
                                    variant="left"
                                    className="order-2 lg:order-1 relative aspect-[547/554] w-full max-w-[547px] rounded-[32px] overflow-hidden credix-shadow bg-[#1F3D2B]"
                                >
                                    <img
                                        src="/images/credix/umkm-ledger.jpg"
                                        alt="Meja pembukuan pajak dan rekonsiliasi bernuansa Forest Green dan Sand Beige"
                                        loading="lazy"
                                        width={800}
                                        height={800}
                                        className="w-full h-full object-cover"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0"
                                        style={{
                                            background:
                                                'linear-gradient(0deg, rgba(31, 61, 43, 0.94) 0%, rgba(31, 61, 43, 0) 46%)',
                                        }}
                                    />
                                    <div className="absolute inset-x-0 bottom-0 p-[32px] sm:p-[42px]">
                                        <h4 className="font-display text-[26px] sm:text-[32px] font-medium leading-[1.2] text-[#FAF8F3]">
                                            Pantau, rekonsiliasi, kunci
                                        </h4>
                                    </div>
                                </Reveal>

                                <Reveal
                                    variant="up"
                                    className="order-1 lg:order-2 flex flex-col gap-[16px] max-w-[470px] lg:ml-auto"
                                >
                                    <h3 className="font-display text-[30px] sm:text-[42px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1F3D2B]">
                                        Perlindungan Pajak PMK 37/2025 yang Terukur
                                    </h3>
                                    <p className="font-body text-[16px] leading-[1.55] tracking-[0.02em] text-[#1F3D2B]/80">
                                        Kesalahan menghitung voucher toko dalam DPP dan agregasi omzet lintas toko rawan
                                        menggerus kas. KawalCair menyiapkan CSV Coretax dan draf surat pernyataan yang
                                        hanya dapat dikunci oleh Owner di Gate C.
                                    </p>
                                </Reveal>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 5. Explore — True Horizontal Sliding Track Carousel (3 Archetypes) */}
                <section id="fitur-tambahan" className="pt-[68px] pb-[88px] overflow-x-clip">
                    <div className="credix-container">
                        <div className="flex flex-col items-center text-center gap-[9px]">
                            <span className="credix-tag">Eksplorasi</span>
                            <h2 className="font-display text-[32px] sm:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1F3D2B] max-w-[760px]">
                                Fitur Tambahan Pembeda Operasional
                            </h2>
                            <p className="font-body text-[16px] leading-[1.5] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[540px]">
                                Enam perangkat taktis dari heatmap COD hingga pemantau perubahan tarif marketplace.
                            </p>
                        </div>

                        <div className="mt-[48px] overflow-visible py-[44px]">
                            <div
                                className="flex transition-transform duration-[850ms] ease-[cubic-bezier(0.19,1,0.22,1)]"
                                style={{ transform: `translate3d(-${activeSlide * 330}px, 0, 0)` }}
                            >
                                {CAROUSEL_SLIDES.map((slide, index) => {
                                    const isActive = index === activeSlide;
                                    const isPhoto = slide.archetype === 'photo';
                                    const isSand = slide.archetype === 'sand';

                                    const bgClass = isSand
                                        ? 'bg-[#E8DCC4] text-[#1F3D2B]'
                                        : 'bg-[#1F3D2B] text-[#FAF8F3]';

                                    const subClass = isSand ? 'text-[#1F3D2B]/80' : 'text-[#FAF8F3]/90';

                                    const accentClass = isSand ? 'text-[#6D28D9]' : 'text-[#C4B5FD]';

                                    return (
                                        <article
                                            key={slide.code}
                                            onClick={() => setActiveSlide(index)}
                                            className={`relative w-[300px] mr-[30px] shrink-0 min-h-[440px] sm:min-h-[470px] rounded-[32px] p-[32px] flex flex-col justify-between overflow-hidden transition-transform duration-[700ms] ease-[cubic-bezier(0.19,1,0.22,1)] cursor-pointer ${bgClass} ${
                                                isActive
                                                    ? 'lg:scale-[1.12] lg:-translate-y-4 z-10 credix-shadow'
                                                    : 'opacity-90'
                                            }`}
                                        >
                                            {isPhoto && (
                                                <>
                                                    <img
                                                        src="/images/credix/hero-canopy.jpg"
                                                        alt=""
                                                        loading="lazy"
                                                        width={640}
                                                        height={480}
                                                        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
                                                    />
                                                    <div
                                                        aria-hidden="true"
                                                        className="pointer-events-none absolute inset-0 bg-[#13261B]/45"
                                                    />
                                                </>
                                            )}

                                            <div className="relative z-10 flex flex-col gap-3">
                                                <div className="flex items-center justify-between">
                                                    <span
                                                        className={`material-symbols-outlined text-[32px] ${accentClass}`}
                                                        aria-hidden="true"
                                                    >
                                                        {slide.icon}
                                                    </span>
                                                    <span className={`font-mono text-[12px] font-bold ${accentClass}`}>
                                                        {slide.code}
                                                    </span>
                                                </div>
                                                <h3 className="mt-2 font-display text-[25px] font-medium leading-[1.2]">
                                                    {slide.title}
                                                </h3>
                                            </div>

                                            <div className="relative z-10 pt-8">
                                                <p className={`font-body text-[15.5px] leading-[1.55] ${subClass}`}>
                                                    {slide.desc}
                                                </p>
                                                <p
                                                    className={`mt-4 font-mono text-[12px] font-semibold ${accentClass}`}
                                                >
                                                    {slide.metric}
                                                </p>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                            <button
                                type="button"
                                aria-label="Slide fitur sebelumnya"
                                onClick={prevSlide}
                                className="w-[76px] h-[46px] rounded-full bg-[#E8DCC4] border border-[#1F3D2B]/25 inline-flex items-center justify-center text-[#1F3D2B] hover:scale-105 transition-transform"
                            >
                                <svg width="26" height="12" viewBox="0 0 26 12" fill="none" aria-hidden="true">
                                    <path
                                        d="M25 6H2M2 6L7 1M2 6L7 11"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>

                            <span className="font-mono text-[13px] text-[#1F3D2B]/75 tabular-nums">
                                {activeSlide + 1} / {CAROUSEL_SLIDES.length}
                            </span>

                            <button
                                type="button"
                                aria-label="Slide fitur berikutnya"
                                onClick={nextSlide}
                                className="w-[76px] h-[46px] rounded-full bg-[#E8DCC4] border border-[#1F3D2B]/25 inline-flex items-center justify-center text-[#1F3D2B] hover:scale-105 transition-transform"
                            >
                                <svg width="26" height="12" viewBox="0 0 26 12" fill="none" aria-hidden="true">
                                    <path
                                        d="M1 6H24M24 6L19 1M24 6L19 11"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </section>

                {/* 6. Full-Bleed Dark Forest Green Band (Exact Credix IX2 Opposing Scrub: +140px / -100px over 0% -> 55%) */}
                <section
                    id="gerbang"
                    ref={gateBandRef}
                    className="relative bg-[#1F3D2B] text-[#FAF8F3] py-[84px] sm:py-[108px] overflow-hidden scroll-mt-16"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-[#8B5CF6]/24 blur-[64px]"
                    />

                    <div className="credix-container relative z-10 flex flex-col items-center text-center">
                        <h2
                            ref={gateHeadingRef}
                            className="relative z-0 font-display text-[44px] sm:text-[70px] lg:text-[96px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#FAF8F3] max-w-[760px] will-change-transform"
                        >
                            Kendali Penuh 3 Gerbang
                        </h2>

                        <div
                            ref={gateConsoleRef}
                            className="relative z-10 mt-6 sm:mt-8 w-full max-w-[380px] will-change-transform"
                        >
                            {/* Soft Forest Green blur veil behind console (mirrors Credix .hand-overlay) */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-x-6 -inset-y-5 rounded-[44px] bg-[#1F3D2B]/90 blur-[28px]"
                            />

                            <div className="relative z-10 w-full rounded-[36px] bg-[#13261B] border border-[#E8DCC4]/22 p-6 shadow-2xl text-left">
                                <div
                                    className="relative p-1 rounded-full bg-white/8 mb-5"
                                    role="tablist"
                                    aria-label="Pilih Gerbang HITL"
                                    onKeyDown={(event) => {
                                        if (event.key === 'ArrowRight') {
                                            event.preventDefault();
                                            const nextKey = GATE_KEYS[(activeGateIndex + 1) % GATE_KEYS.length];
                                            selectGateTab(nextKey);
                                            gateTabRefs.current[nextKey]?.focus();
                                        } else if (event.key === 'ArrowLeft') {
                                            event.preventDefault();
                                            const nextKey =
                                                GATE_KEYS[(activeGateIndex - 1 + GATE_KEYS.length) % GATE_KEYS.length];
                                            selectGateTab(nextKey);
                                            gateTabRefs.current[nextKey]?.focus();
                                        }
                                    }}
                                >
                                    <div className="relative grid grid-cols-3">
                                        {/* Sliding Electric Purple Pill with Squash & Stretch */}
                                        <div
                                            aria-hidden="true"
                                            className="kc-gate-pill-track pointer-events-none absolute inset-y-0 left-0 w-1/3 z-0"
                                            style={{ transform: `translate3d(${activeGateIndex * 100}%, 0, 0)` }}
                                        >
                                            <div
                                                key={gateMotion.seq}
                                                className={`h-full w-full rounded-full bg-[#7C3AED] shadow-[0_4px_14px_rgba(124,58,237,0.42)] ${
                                                    gateMotion.seq === 0
                                                        ? ''
                                                        : gateMotion.jump === 2
                                                          ? 'kc-gate-pill-squash-wide'
                                                          : 'kc-gate-pill-squash'
                                                }`}
                                            />
                                        </div>

                                        {GATE_KEYS.map((key) => {
                                            const active = activeGateTab === key;
                                            return (
                                                <button
                                                    key={key}
                                                    ref={(el) => {
                                                        gateTabRefs.current[key] = el;
                                                    }}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={active}
                                                    onClick={() => selectGateTab(key)}
                                                    className={
                                                        active
                                                            ? 'relative z-10 py-1.5 rounded-full text-white font-label text-[12px] font-semibold transition-colors duration-200'
                                                            : 'relative z-10 py-1.5 rounded-full font-label text-[12px] text-[#E8DCC4]/85 hover:text-[#FAF8F3] transition-colors duration-200'
                                                    }
                                                >
                                                    {HITL_GATES[key].code}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div
                                    key={activeGateTab}
                                    style={{ '--kc-gate-dir': String(gateMotion.dir) } as React.CSSProperties}
                                    className={`${
                                        gateMotion.seq === 0 ? '' : 'kc-gate-panel-enter'
                                    } flex flex-col gap-3`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#C4B5FD]">
                                            {gateData.label}
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-mono text-[10px] font-bold">
                                            {gateData.authority}
                                        </span>
                                    </div>
                                    <p className="font-mono text-[30px] font-bold text-[#FAF8F3] tabular-nums leading-none">
                                        {gateData.impact}
                                    </p>
                                    <p className="font-body text-[14px] leading-[1.55] text-[#E8DCC4]/90">
                                        {gateData.summary}
                                    </p>
                                    <div className="pt-3 border-t border-[#E8DCC4]/15 font-mono text-[11px] text-[#C4B5FD]">
                                        Output: {gateData.output}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <h3 className="mt-9 font-display text-[24px] sm:text-[32px] font-medium leading-[1.2] text-white max-w-[540px]">
                            Keputusan uang dan pajak tetap di tangan pemilik usaha.
                        </h3>

                        <button
                            type="button"
                            disabled={enteringRole !== null}
                            onClick={() => enterSandbox('owner')}
                            className="credix-btn mt-[35px]"
                        >
                            {enteringRole === 'owner' ? 'Memuat...' : 'Uji 3 Gerbang Gratis'}
                        </button>
                    </div>
                </section>

                {/* 7. Interactive 4-Tab Underline Showcase (Exact 1066x336 Panel + Text Below) */}
                <section id="cara-kerja" className="py-[76px] sm:py-[96px] scroll-mt-20">
                    <div className="credix-container flex flex-col gap-[40px]">
                        <div className="flex flex-col items-center text-center gap-[9px]">
                            <span className="credix-tag">Alur Kerja</span>
                            <h2 className="font-display text-[32px] sm:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1F3D2B] max-w-[760px]">
                                Alur Transparan dari CSV ke Keputusan
                            </h2>
                            <p className="font-body text-[16px] leading-[1.5] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[540px]">
                                Memisahkan kalkulasi deterministik Rust dari otoritas akhir manusia di setiap tahapan.
                            </p>
                        </div>

                        <div ref={workflowStageRef} className="flex flex-col items-center">
                            <div
                                className="relative w-full max-w-[620px] mb-[18px] grid grid-cols-2 sm:grid-cols-4"
                                role="tablist"
                                aria-label="Tahap alur kerja KawalCair"
                                onKeyDown={(event) => {
                                    if (event.key === 'ArrowRight') {
                                        event.preventDefault();
                                        const nextKey = WORKFLOW_KEYS[(activeWorkflowIndex + 1) % WORKFLOW_KEYS.length];
                                        setActiveWorkflow(nextKey);
                                        workflowTabRefs.current[nextKey]?.focus();
                                    } else if (event.key === 'ArrowLeft') {
                                        event.preventDefault();
                                        const nextKey =
                                            WORKFLOW_KEYS[
                                                (activeWorkflowIndex - 1 + WORKFLOW_KEYS.length) % WORKFLOW_KEYS.length
                                            ];
                                        setActiveWorkflow(nextKey);
                                        workflowTabRefs.current[nextKey]?.focus();
                                    }
                                }}
                            >
                                {/* Sliding underline bar on desktop 4-column tab row */}
                                <span
                                    aria-hidden="true"
                                    style={{ transform: `translate3d(${activeWorkflowIndex * 100}%, 0, 0)` }}
                                    className="pointer-events-none hidden sm:block absolute left-0 bottom-0 h-[3px] w-1/4 bg-[#1F3D2B] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                />

                                {WORKFLOW_KEYS.map((key, idx) => {
                                    const active = activeWorkflow === key;
                                    return (
                                        <button
                                            key={key}
                                            ref={(el) => {
                                                workflowTabRefs.current[key] = el;
                                            }}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => setActiveWorkflow(key)}
                                            style={{ transitionDelay: `${idx * 45}ms` }}
                                            className={
                                                active
                                                    ? 'h-[42px] px-4 border-b-[3px] sm:border-b border-[#1F3D2B] sm:border-[#1F3D2B]/20 font-body text-[17px] font-medium text-[#1F3D2B] transition-colors'
                                                    : 'h-[42px] px-4 border-b border-[#1F3D2B]/20 font-body text-[17px] font-medium text-[#1F3D2B]/65 hover:text-[#1F3D2B] transition-colors'
                                            }
                                        >
                                            {WORKFLOW_TABS[key].label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div
                                key={activeWorkflow}
                                data-active={workflowVisible ? 'true' : 'false'}
                                className="kc-wf-stage w-full max-w-[1066px] flex flex-col items-center gap-[14px]"
                            >
                                <div className="relative w-full h-[260px] sm:h-[336px] rounded-[12px] bg-[#E8DCC4] flex items-center justify-center overflow-hidden">
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 1066 336"
                                        className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
                                        preserveAspectRatio="xMidYMid slice"
                                    >
                                        <circle
                                            cx="533"
                                            cy="168"
                                            r="72"
                                            fill="none"
                                            stroke="#1F3D2B"
                                            strokeWidth="1.2"
                                            className="kc-wf-ring"
                                            style={{ animationDelay: '60ms' }}
                                        />
                                        <circle
                                            cx="533"
                                            cy="168"
                                            r="138"
                                            fill="none"
                                            stroke="#8B5CF6"
                                            strokeWidth="1.2"
                                            className="kc-wf-ring"
                                            style={{ animationDelay: '150ms' }}
                                        />
                                        <circle
                                            cx="533"
                                            cy="168"
                                            r="214"
                                            fill="none"
                                            stroke="#1F3D2B"
                                            strokeWidth="1"
                                            className="kc-wf-ring"
                                            style={{ animationDelay: '240ms' }}
                                        />
                                        <circle
                                            cx="533"
                                            cy="168"
                                            r="298"
                                            fill="none"
                                            stroke="#1F3D2B"
                                            strokeWidth="1"
                                            className="kc-wf-ring"
                                            style={{ animationDelay: '330ms' }}
                                        />
                                    </svg>
                                    {/* Dead-center icon circle pinned directly on SVG ring bullseye (50%, 50%) */}
                                    <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                                        <div className="kc-wf-icon w-[74px] h-[74px] rounded-full bg-[#1F3D2B] text-[#C4B5FD] flex items-center justify-center shadow-[0_8px_24px_rgba(31,61,43,0.18)]">
                                            <span className="material-symbols-outlined text-[34px]" aria-hidden="true">
                                                {workflowData.icon}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Tool chips anchored cleanly beneath the centered ring bullseye */}
                                    <div className="absolute inset-x-4 top-[calc(50%+54px)] z-10 flex flex-wrap items-center justify-center gap-2">
                                        {workflowData.tools.map((tool, idx) => (
                                            <span
                                                key={tool}
                                                style={{ animationDelay: `${180 + idx * 90}ms` }}
                                                className="kc-wf-chip px-3 py-1 rounded-full bg-[#FAF8F3]/95 border border-[#1F3D2B]/15 font-mono text-[12px] text-[#1F3D2B]"
                                            >
                                                {tool}()
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <p className="kc-wf-desc font-body text-[16px] leading-[1.55] tracking-[0.02em] text-center text-[#1F3D2B]/80 max-w-[540px]">
                                    {workflowData.desc}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 8. Staggered 3-Col RBAC Grid (Exact Credix Testimonials Geometry) */}
                <section id="peran" className="py-[68px] scroll-mt-20">
                    <div className="credix-container">
                        <h2 className="text-center font-display text-[32px] sm:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1F3D2B]">
                            Empat Peran Tim dengan Otorisasi Nyata
                        </h2>

                        <div className="mt-[56px] grid grid-cols-1 md:grid-cols-3 gap-[16px]">
                            <div className="p-4 sm:p-6 flex flex-col justify-start">
                                <p className="font-body text-[16px] leading-[1.55] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[280px]">
                                    Seluruh batas otorisasi divalidasi langsung di server Rust. Pilih salah satu peran
                                    berikut untuk langsung mengujinya di Judge Sandbox berisi 450 order.
                                </p>
                            </div>

                            {RBAC_CARDS.map((card, idx) => (
                                <Reveal
                                    key={card.role}
                                    variant="up"
                                    delayMs={(idx % 2) * 65}
                                    className="min-h-[380px] lg:min-h-[450px] rounded-[16px] bg-[#E8DCC4] border border-[#D8CBB0] p-[32px] flex flex-col justify-between"
                                >
                                    <div className="flex flex-col gap-3">
                                        <div className="w-[46px] h-[46px] rounded-full bg-[#1F3D2B] text-[#FAF8F3] flex items-center justify-center">
                                            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                                                {card.icon}
                                            </span>
                                        </div>
                                        <h3 className="font-display text-[24px] font-semibold leading-[1.2] text-[#1F3D2B]">
                                            {card.title}
                                        </h3>
                                        <span className="font-mono text-[12px] font-semibold text-[#6D28D9]">
                                            {card.scope}
                                        </span>
                                    </div>

                                    <div className="pt-6 flex flex-col gap-5">
                                        <p className="font-body text-[16px] leading-[1.55] tracking-[0.015em] text-[#1F3D2B]/82">
                                            {card.desc}
                                        </p>
                                        <button
                                            type="button"
                                            disabled={enteringRole !== null}
                                            onClick={() => enterSandbox(card.role)}
                                            className="credix-btn-solid w-full"
                                        >
                                            {enteringRole === card.role
                                                ? 'Memuat Sandbox...'
                                                : `Masuk sebagai ${card.title}`}
                                        </button>
                                    </div>
                                </Reveal>
                            ))}

                            <div className="hidden md:flex p-6 flex-col justify-end">
                                <div className="credix-line mb-4" />
                                <p className="font-mono text-[12px] text-[#1F3D2B]/75">
                                    Signed Approval Token · RBAC HTTP 403 · Idempotency HTTP 409
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 9. FAQ Stacking Cards */}
                <section id="faq" className="py-[76px] scroll-mt-20">
                    <div className="credix-container flex flex-col gap-[40px]">
                        <div className="flex flex-col items-center text-center gap-[9px]">
                            <span className="credix-tag">FAQ</span>
                            <h2 className="font-display text-[32px] sm:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1F3D2B]">
                                Pertanyaan Seputar KawalCair
                            </h2>
                            <p className="font-body text-[16px] leading-[1.5] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[540px]">
                                Ringkasan teknis mengenai mode demo tanpa API key, batas agen AI, dan kepatuhan PMK
                                37/2025.
                            </p>
                        </div>

                        <FaqStackingCards
                            items={FAQ_ITEMS}
                            ctaTitle="Siap mencoba simulasi 450 order lintas marketplace?"
                            ctaLabel="Buka Judge Sandbox"
                            ctaBusy={enteringRole !== null}
                            ctaBusyLabel="Memuat..."
                            onCtaClick={() => enterSandbox('owner')}
                            defaultOpenIndex={null}
                        />
                    </div>
                </section>

                {/* 10. Overlapping Dark CTA Banner */}
                <CredixCtaBanner
                    onEnterSandbox={() => enterSandbox('owner')}
                    enteringSandbox={enteringRole === 'owner'}
                />
            </main>

            <CredixFooter withOverlapOffset onEnterSandbox={() => enterSandbox('owner')} />
        </div>
    );
}
