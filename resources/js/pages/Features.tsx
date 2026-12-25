import { Link, router } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

import { CountUpNumber } from '../components/CountUpNumber';
import { CredixCtaBanner } from '../components/CredixCtaBanner';
import { CredixFooter } from '../components/CredixFooter';
import { CredixNavbar } from '../components/CredixNavbar';
import { FeaturesCommandPreviewSkeleton } from '../components/PreviewSkeletons';
import { useInViewReveal, usePrefersReducedMotion } from '../hooks/useScrollMotion';

interface FeaturesProps {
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

type PillarTabKey = 'tools' | 'hitl' | 'replan' | 'audit';

interface RevealProps {
    variant?: 'up' | 'left' | 'right';
    delayMs?: number;
    className?: string;
    children: ReactNode;
}

function Reveal({ variant = 'up', delayMs = 0, className = '', children }: RevealProps) {
    const { ref, visible } = useInViewReveal<HTMLDivElement>();
    const variantClass =
        variant === 'left' ? 'kc-reveal-left' : variant === 'right' ? 'kc-reveal-right' : 'kc-reveal-up';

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

const FORENSIC_CHECKLIST = [
    {
        code: 'F1',
        text: 'Ingestor CSV multi-kanal dengan deteksi duplikasi idempoten lintas Shopee, TikTok, dan Tokopedia.',
    },
    {
        code: 'F2',
        text: 'Forensik potongan admin berlebih, ongkir retur ganda, dan hitungan mundur SLA pengajuan banding.',
    },
    {
        code: 'T1',
        text: 'Heatmap COD zona merah per provinsi untuk menekan rasio paket retur gagal kirim.',
    },
    {
        code: 'T3',
        text: 'Evidence Vault dengan lampiran foto timbang, video kemas, dan integritas hash SHA-256.',
    },
] as const;

const TAX_MARGIN_CHECKLIST = [
    {
        code: 'F3',
        text: 'Tax Guard PMK 37/2025 yang memisahkan DPP voucher toko vs platform secara otomatis.',
    },
    {
        code: 'F4',
        text: 'Detektor Bleeding SKU untuk membongkar produk laris yang diam-diam menggerus laba bersih.',
    },
    {
        code: 'T2',
        text: 'Simulator margin What-If agar pemilik menguji kenaikan harga atau penurunan diskon sebelum terbit.',
    },
    {
        code: 'T6',
        text: 'Notifikasi persetujuan dan peringatan kuota pajak via Telegram, Webhook, serta Email.',
    },
] as const;

const SYSTEM_SWATCHES = [
    { hex: '#0F1D15', label: 'Deep Pine', textDark: false },
    { hex: '#13261B', label: 'Forest Dark', textDark: false },
    { hex: '#1F3D2B', label: 'Forest Green', textDark: false },
    { hex: '#2E573F', label: 'Moss Pine', textDark: false },
    { hex: '#4B785D', label: 'Sage Leaf', textDark: false },
    { hex: '#FAF8F3', label: 'Alabaster', textDark: true },
    { hex: '#E8DCC4', label: 'Sand Beige', textDark: true },
    { hex: '#C4B5FD', label: 'Purple Mist', textDark: true },
    { hex: '#8B5CF6', label: 'Electric Purple', textDark: false },
    { hex: '#6D28D9', label: 'Deep Violet', textDark: false },
] as const;

const PILLAR_TABS: {
    key: PillarTabKey;
    title: string;
    shortDesc: string;
    badge: string;
    heading: string;
    summary: string;
    items: { code: string; label: string; meta: string; status: string }[];
}[] = [
    {
        key: 'tools',
        title: '6 Tool Calling Deterministik',
        shortDesc: 'Agen memanggil fungsi Rust dan kueri MySQL terprogram, bukan menebak angka lewat teks.',
        badge: 'Beyond Text Generation',
        heading: 'Eksekusi Fungsi Terprogram di Atas Basis Data',
        summary:
            'Setiap instruksi pengguna dipecah menjadi pemanggilan tool yang divalidasi skemanya di server Rust sehingga seluruh kalkulasi Rupiah 100% reproduksibel.',
        items: [
            {
                code: 'TOOL 01',
                label: 'audit_settlement_discrepancy',
                meta: 'Hitung selisih fee & ongkir retur per invoice',
                status: 'Deterministik',
            },
            {
                code: 'TOOL 02',
                label: 'calculate_sku_margin',
                meta: 'Ukur laba bersih setelah HPP, iklan & retur COD',
                status: 'Deterministik',
            },
            {
                code: 'TOOL 03',
                label: 'check_pmk37_threshold',
                meta: 'Pantau akumulasi omzet Rp 500 Jt/tahun lintas toko',
                status: 'Deterministik',
            },
            {
                code: 'TOOL 04',
                label: 'draft_dispute_pack & export_coretax_csv',
                meta: 'Susun berkas banding PDF & CSV e-Bupot Coretax',
                status: 'Wajib HITL',
            },
        ],
    },
    {
        key: 'hitl',
        title: '3 Gerbang Persetujuan HITL',
        shortDesc: 'Aksi berisiko dikunci RBAC 403, token bertanda tangan, dan penjaga idempotensi 409.',
        badge: 'Human-in-the-Loop',
        heading: 'Manusia Memegang Kendali Final Sebelum Eksekusi',
        summary:
            'Agen AI menyusun bukti dan rekomendasi secara otonom, lalu menjeda alur kerja pada tiga gerbang kritikal hingga pemilik atau peran berwenang memberi persetujuan.',
        items: [
            {
                code: 'GATE A',
                label: 'Pengajuan Sengketa Payout & COD',
                meta: 'Hanya Owner · PDF 1.4 bukti resi & foto timbang',
                status: 'RBAC 403',
            },
            {
                code: 'GATE B',
                label: 'Penyesuaian Harga & Diskon Bleeding SKU',
                meta: 'Owner / Finance · Simulasi dampak margin bersih',
                status: 'Idempoten 409',
            },
            {
                code: 'GATE C',
                label: 'Finalisasi Ekspor Pajak PMK 37/2025',
                meta: 'Owner / Akuntan · CSV siap unggah Coretax DJP',
                status: 'Token Bertanda',
            },
        ],
    },
    {
        key: 'replan',
        title: 'Adaptive Re-Planning Loop',
        shortDesc: 'Penolakan di gerbang HITL memicu agen menyusun ulang strategi dengan batasan baru.',
        badge: 'Reasoning & Decomposition',
        heading: 'Belajar dari Koreksi Pemilik Tanpa Mengulang dari Nol',
        summary:
            'Saat pemilik menolak rekomendasi harga atau sengketa karena kebijakan promo toko, agen membaca catatan koreksi dan menyusun alternatif kedua yang tetap patuh margin.',
        items: [
            {
                code: 'STEP 1',
                label: 'Rencana Awal Ditolak Pemilik',
                meta: 'Catatan: "Kenaikan maksimal Rp 3.000 agar konversi terjaga"',
                status: 'Tercatat',
            },
            {
                code: 'STEP 2',
                label: 'Agen Memanggil Ulang Simulator Margin',
                meta: 'Kombinasi kenaikan Rp 3.000 + pangkas voucher toko 2%',
                status: 'Otomatis',
            },
            {
                code: 'STEP 3',
                label: 'Gerbang Persetujuan Baru Diterbitkan',
                meta: 'Proyeksi margin naik +9,8% dengan nomor revisi berantai',
                status: 'Siap Validasi',
            },
        ],
    },
    {
        key: 'audit',
        title: 'Audit Trail SHA-256 & Mode Ganda',
        shortDesc: 'Berjalan dengan Google Gemini Live atau Deterministic Fallback tanpa API key.',
        badge: 'Stabilitas & Keamanan',
        heading: 'Jejak Keputusan Tidak Dapat Diubah dan Siap Diuji Kapan Saja',
        summary:
            'Setiap panggilan tool, persetujuan, dan penolakan tersimpan append-only ber-hash SHA-256. Jika kuota LLM tidak aktif, mesin fallback menjaga seluruh fitur tetap berjalan.',
        items: [
            {
                code: 'MODE 1',
                label: 'Google Gemini Live Function Calling',
                meta: 'Aktif otomatis saat GEMINI_API_KEY tersedia di server',
                status: 'Siap Produksi',
            },
            {
                code: 'MODE 2',
                label: 'Deterministic Fallback Orchestrator',
                meta: 'Menjalankan 6 tool Rust identik tanpa ketergantungan API',
                status: '100% Stabil',
            },
            {
                code: 'CHAIN',
                label: 'Append-Only SHA-256 Ledger',
                meta: 'Memverifikasi aktor, peran RBAC, stempel waktu & payload',
                status: 'Terverifikasi',
            },
        ],
    },
];

const SIMULATOR_SKUS = [
    {
        sku: 'KWL-HOD-BLK',
        name: 'Hoodie Fleece Heavyweight',
        baseMargin: -4.2,
        adjustedMargin: 11.6,
        baseGap: -1_420_000,
        adjustedGain: 3_860_000,
    },
    {
        sku: 'KWL-TOT-SND',
        name: 'Canvas Tote Bag Sand',
        baseMargin: -1.8,
        adjustedMargin: 9.4,
        baseGap: -640_000,
        adjustedGain: 2_190_000,
    },
    {
        sku: 'KWL-CAP-FRS',
        name: 'Twill Cap Forest Edition',
        baseMargin: 1.5,
        adjustedMargin: 12.1,
        baseGap: -290_000,
        adjustedGain: 1_540_000,
    },
] as const;

export default function Features({ signedIn, aiEngineMode, stats }: FeaturesProps) {
    const reducedMotion = usePrefersReducedMotion();
    const [entering, setEntering] = useState(false);
    const [activePillar, setActivePillar] = useState<PillarTabKey>('tools');
    const [applyPriceFix, setApplyPriceFix] = useState(false);
    const [previewLoading, setPreviewLoading] = useState(() => !reducedMotion);

    useEffect(() => {
        if (reducedMotion) {
            setPreviewLoading(false);
            return;
        }
        const timer = window.setTimeout(() => setPreviewLoading(false), 650);
        return () => window.clearTimeout(timer);
    }, [reducedMotion]);

    const enterSandbox = () => {
        setEntering(true);
        router.post('/sandbox/enter', { role: 'owner' }, { onFinish: () => setEntering(false) });
    };

    const currentPillar = PILLAR_TABS.find((item) => item.key === activePillar) ?? PILLAR_TABS[0];

    return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#1F3D2B]">
            <CredixNavbar
                mode="solid"
                activeRoute="features"
                signedIn={signedIn}
                onEnterSandbox={enterSandbox}
                enteringSandbox={entering}
            />

            <main>
                {/* 1. Credix Features Hero: Soft Sand Beige canvas + left editorial copy + 3D Isometric Dashboard */}
                <section className="relative overflow-hidden bg-[#E8DCC4] pt-[124px] sm:pt-[142px] pb-0">
                    <div className="credix-container">
                        <div className="max-w-[780px]">
                            <h1 className="kc-load-1 font-display text-[38px] sm:text-[52px] lg:text-[60px] font-medium leading-[1.12] tracking-[-0.025em] text-[#1F3D2B]">
                                Bangun Operasi Pencairan Toko Lebih Cermat dengan Agen AI
                            </h1>
                            <p className="kc-load-2 mt-5 font-body text-[16px] sm:text-[18px] leading-[1.55] text-[#1F3D2B]/82 max-w-[600px]">
                                {stats.coreFeatures} fitur inti forensik dan {stats.addonFeatures} modul pengaman
                                operasional yang menggabungkan aritmetika Rust deterministik dengan kendali persetujuan
                                manusia.
                            </p>
                            <div className="kc-load-3 mt-8 flex flex-wrap items-center gap-4">
                                <button
                                    type="button"
                                    disabled={entering}
                                    onClick={enterSandbox}
                                    className="credix-btn-solid"
                                >
                                    {entering ? 'Memuat Sandbox...' : 'Coba Judge Sandbox'}
                                </button>
                                <a
                                    href="#gerbang-fitur"
                                    className="font-label text-[15px] font-semibold text-[#1F3D2B] underline underline-offset-4 hover:text-[#6D28D9] transition-colors"
                                >
                                    Lihat Arsitektur 3 Gerbang
                                </a>
                            </div>
                        </div>

                        {/* 3D Isometric Tilted Product Showcase (Credix /features signature) */}
                        <div
                            className="kc-load-4 relative mt-14 sm:mt-16 pb-20 sm:pb-28"
                            style={{ perspective: '3000px', perspectiveOrigin: '50% 100%' }}
                        >
                            {/* Soft backplate layers behind isometric bezel on desktop */}
                            <div
                                aria-hidden="true"
                                className="hidden lg:block absolute inset-x-10 top-6 bottom-12 rounded-[36px] bg-[#1F3D2B]/14 -z-10"
                                style={{
                                    transform:
                                        'translate3d(24px, 30px, 0) rotateX(18deg) rotateY(14deg) rotateZ(-14deg)',
                                }}
                            />
                            <div className="mx-auto max-w-[1040px] lg:[transform:rotateX(16deg)_rotateY(12deg)_rotateZ(-10deg)] transition-transform duration-700">
                                <div className="rounded-[34px] credix-bezel">
                                    {previewLoading ? (
                                        <FeaturesCommandPreviewSkeleton />
                                    ) : (
                                        <div className="kc-tab-enter rounded-[28px] bg-[#FAF8F3] credix-shadow overflow-hidden border border-[#1F3D2B]/12">
                                            {/* Top bar inside dashboard mockup */}
                                            <div className="px-6 py-4 bg-[#1F3D2B] text-[#FAF8F3] flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center gap-3">
                                                    <span className="font-display text-[14px] font-extrabold uppercase tracking-[0.04em]">
                                                        KawalCair Command
                                                    </span>
                                                    <span className="px-2.5 py-0.5 rounded-full bg-white/12 font-mono text-[11px] text-[#E8DCC4]">
                                                        {aiEngineMode === 'gemini_live'
                                                            ? 'Gemini Live + Rust'
                                                            : 'Deterministic Engine Aktif'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 font-mono text-[12px] text-[#E8DCC4]">
                                                    <span>
                                                        <CountUpNumber
                                                            value={stats.ordersAudited}
                                                            suffix=" order"
                                                            durationMs={1000}
                                                        />
                                                    </span>
                                                    <span>·</span>
                                                    <span>
                                                        <CountUpNumber
                                                            value={stats.storesConnected}
                                                            suffix=" kanal toko"
                                                            durationMs={900}
                                                        />
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-5">
                                                <div className="md:col-span-5 rounded-[22px] bg-[#1F3D2B] text-[#FAF8F3] p-5 flex flex-col justify-between gap-4">
                                                    <div>
                                                        <p className="font-mono text-[11px] text-[#C4B5FD] uppercase">
                                                            Total Selisih Terdeteksi
                                                        </p>
                                                        <p className="mt-1 font-mono text-[28px] sm:text-[32px] font-bold tabular-nums">
                                                            <CountUpNumber
                                                                value={4_572_500}
                                                                prefix="Rp "
                                                                durationMs={1200}
                                                            />
                                                        </p>
                                                        <p className="mt-1 font-body text-[13px] text-[#E8DCC4]/88">
                                                            Dari 27 invoice anomali potongan admin &amp; ongkir retur
                                                            ganda
                                                        </p>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2.5">
                                                        <div className="rounded-[14px] bg-white/10 p-3">
                                                            <p className="font-label text-[11px] text-[#E8DCC4]">
                                                                Gerbang HITL
                                                            </p>
                                                            <p className="font-mono text-[18px] font-bold mt-0.5">
                                                                <CountUpNumber
                                                                    value={stats.gatesEnforced}
                                                                    suffix=" Aktif"
                                                                    durationMs={900}
                                                                />
                                                            </p>
                                                        </div>
                                                        <div className="rounded-[14px] bg-white/10 p-3">
                                                            <p className="font-label text-[11px] text-[#E8DCC4]">
                                                                Kuota PMK 37
                                                            </p>
                                                            <p className="font-mono text-[18px] font-bold text-[#C4B5FD] mt-0.5">
                                                                <CountUpNumber
                                                                    value={89.7}
                                                                    decimals={1}
                                                                    suffix="%"
                                                                    durationMs={1100}
                                                                />
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="md:col-span-7 flex flex-col gap-3">
                                                    {[
                                                        {
                                                            id: 'GATE A',
                                                            title: 'Sengketa Potongan Admin Shopee #INV-8841',
                                                            amount: 'Rp 2.184.000',
                                                            badge: 'SLA 14 Jam',
                                                            badgeClass: 'tag-urgent text-[#7A1F1A]',
                                                        },
                                                        {
                                                            id: 'GATE B',
                                                            title: 'Koreksi Margin 3 Bleeding SKU TikTok Shop',
                                                            amount: '+9,8% Proyeksi',
                                                            badge: 'Bisa Re-Plan',
                                                            badgeClass: 'tag-purple text-[#6D28D9]',
                                                        },
                                                        {
                                                            id: 'GATE C',
                                                            title: 'Ekspor CSV e-Bupot PPh 22 Masa Berjalan',
                                                            amount: 'Siap Coretax',
                                                            badge: 'Hash SHA-256',
                                                            badgeClass: 'tag-healthy text-[#15473E]',
                                                        },
                                                    ].map((row) => (
                                                        <div
                                                            key={row.id}
                                                            className="rounded-[16px] bg-[#E8DCC4]/65 border border-[#1F3D2B]/10 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <span className="px-2.5 py-1 rounded-[8px] bg-[#1F3D2B] text-[#FAF8F3] font-mono text-[11px] font-bold shrink-0">
                                                                    {row.id}
                                                                </span>
                                                                <span className="font-label text-[13.5px] font-semibold text-[#1F3D2B] truncate">
                                                                    {row.title}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2.5 shrink-0">
                                                                <span className="font-mono text-[13px] font-bold text-[#1F3D2B] tabular-nums">
                                                                    {row.amount}
                                                                </span>
                                                                <span
                                                                    className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] ${row.badgeClass}`}
                                                                >
                                                                    {row.badge}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Smooth bottom fade into page canvas */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] credix-hero-fade"
                    />
                </section>

                {/* 2. Ecosystem Marquee Strip (matches Credix /features) */}
                <section aria-label="Ekosistem dan standar KawalCair" className="py-10 overflow-hidden">
                    <div className="credix-container relative">
                        <div className="relative overflow-hidden py-3">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10 credix-fade-left"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 credix-fade-right"
                            />
                            <div className="credix-marquee-track gap-12 sm:gap-16">
                                {MARQUEE_ITEMS.map((item) => (
                                    <div
                                        key={item.name}
                                        className="flex items-center gap-2.5 text-[#1F3D2B]/72 shrink-0"
                                    >
                                        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                                            {item.icon}
                                        </span>
                                        <span className="font-display text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap">
                                            {item.name}
                                        </span>
                                    </div>
                                ))}
                                {MARQUEE_ITEMS.map((item) => (
                                    <div
                                        key={`dup-${item.name}`}
                                        aria-hidden="true"
                                        className="credix-marquee-dup flex items-center gap-2.5 text-[#1F3D2B]/72 shrink-0"
                                    >
                                        <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                                        <span className="font-display text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap">
                                            {item.name}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Product Direction Header + 2 Alternating .services-card Blocks */}
                <section className="credix-container py-16 sm:py-24">
                    <Reveal className="flex flex-col gap-6">
                        <h2 className="font-display text-[32px] sm:text-[46px] font-medium leading-[1.18] tracking-[-0.02em] max-w-[740px]">
                            Dirancang Menutup Kebocoran Kas dari Gudang hingga Laporan Pajak
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_auto] gap-6 items-end pb-8 border-b border-[#1F3D2B]/16">
                            <p className="font-body text-[16px] leading-[1.6] text-[#1F3D2B]/78 max-w-[640px]">
                                Setiap modul KawalCair memecahkan titik bocor yang paling sering dialami toko
                                multi-kanal Indonesia, mulai dari selisih settlement marketplace hingga kesiapan arsip
                                Coretax DJP.
                            </p>
                            <Link href="/contact" className="credix-btn justify-self-start md:justify-self-end">
                                Konsultasi Kebutuhan
                            </Link>
                        </div>
                    </Reveal>

                    {/* Services Card 1 */}
                    <Reveal className="mt-10 rounded-[24px] bg-[#E8DCC4] border border-[#1F3D2B]/12 p-7 sm:p-[50px] grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
                        <div className="flex flex-col gap-6">
                            <div>
                                <span className="credix-tag">MODUL FORENSIK</span>
                                <h3 className="mt-4 font-display text-[28px] sm:text-[34px] font-medium leading-[1.2] tracking-[-0.02em]">
                                    Forensik Payout, Retur COD &amp; Bukti Resi
                                </h3>
                                <p className="mt-3 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/80">
                                    Tidak perlu lagi mencocokkan ratusan baris mutasi secara manual di spreadsheet. Agen
                                    memetakan seluruh komponen biaya dan menyusun berkas banding terverifikasi.
                                </p>
                            </div>
                            <ul className="flex flex-col gap-4">
                                {FORENSIC_CHECKLIST.map((item) => (
                                    <li key={item.code} className="flex items-start gap-3.5">
                                        <span
                                            aria-hidden="true"
                                            className="w-[28px] h-[28px] rounded-full bg-[#1F3D2B] text-[#FAF8F3] inline-flex items-center justify-center shrink-0 mt-0.5"
                                        >
                                            <span className="material-symbols-outlined text-[16px]">check</span>
                                        </span>
                                        <span className="font-body text-[15.5px] leading-[1.55] text-[#1F3D2B]/88">
                                            <strong className="font-mono text-[13px] mr-1.5 text-[#6D28D9]">
                                                {item.code}
                                            </strong>
                                            {item.text}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Visual Product UI Card 1 */}
                        <div className="rounded-[24px] bg-[#FAF8F3] border border-[#1F3D2B]/14 p-5 sm:p-6 credix-shadow">
                            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#1F3D2B]/12">
                                <div>
                                    <p className="font-label text-[12px] text-[#355240]">
                                        Evidence Vault · Paket Sengketa
                                    </p>
                                    <p className="font-display text-[18px] font-semibold mt-0.5">
                                        Antrean Klaim Prioritas SLA
                                    </p>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-[#7C3AED] text-white font-mono text-[11px] font-semibold">
                                    3 Siap PDF
                                </span>
                            </div>

                            <div className="mt-4 flex flex-col gap-3">
                                {[
                                    {
                                        inv: 'INV-SHP-8841',
                                        issue: 'Potongan admin ekstra +1,8% & ongkir retur ganda',
                                        gap: 1_125_000,
                                        sla: '14 jam tersisa',
                                        tone: 'tag-urgent text-[#7A1F1A]',
                                    },
                                    {
                                        inv: 'INV-TIK-4410',
                                        issue: 'Paket COD hilang di hub transit tanpa kompensasi',
                                        gap: 685_000,
                                        sla: '22 jam tersisa',
                                        tone: 'tag-warning text-[#613E0E]',
                                    },
                                    {
                                        inv: 'INV-TKP-2093',
                                        issue: 'Potongan kampanye bebas ongkir ganda',
                                        gap: 374_000,
                                        sla: '38 jam tersisa',
                                        tone: 'tag-healthy text-[#15473E]',
                                    },
                                ].map((row) => (
                                    <div
                                        key={row.inv}
                                        className="rounded-[16px] bg-[#E8DCC4]/55 p-4 flex flex-col gap-2"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[12px] font-bold text-[#1F3D2B]">
                                                {row.inv}
                                            </span>
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] ${row.tone}`}
                                            >
                                                {row.sla}
                                            </span>
                                        </div>
                                        <p className="font-body text-[13.5px] text-[#355240]">{row.issue}</p>
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="font-mono text-[11px] text-[#6D28D9]">
                                                Bukti timbang terlampir · SHA-256
                                            </span>
                                            <span className="font-mono text-[14px] font-bold tabular-nums">
                                                <CountUpNumber value={row.gap} prefix="Rp " durationMs={1000} />
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Reveal>

                    {/* Services Card 2 (Alternating: Interactive Margin Simulator on Left, Checklist on Right) */}
                    <Reveal className="mt-8 rounded-[24px] bg-[#E8DCC4] border border-[#1F3D2B]/12 p-7 sm:p-[50px] grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
                        {/* Visual Interactive Margin Card */}
                        <div className="order-2 lg:order-1 rounded-[24px] bg-[#FAF8F3] border border-[#1F3D2B]/14 p-5 sm:p-6 credix-shadow">
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1F3D2B]/12">
                                <div>
                                    <p className="font-label text-[12px] text-[#355240]">
                                        Simulator Margin What-If · T2
                                    </p>
                                    <p className="font-display text-[18px] font-semibold mt-0.5">
                                        {applyPriceFix ? 'Skenario Sesudah Koreksi Gate B' : 'Kondisi Saat Ini (Rugi)'}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    aria-pressed={applyPriceFix}
                                    onClick={() => setApplyPriceFix((prev) => !prev)}
                                    className={
                                        applyPriceFix
                                            ? 'px-3.5 py-2 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-label text-[12.5px] font-semibold transition-colors'
                                            : 'px-3.5 py-2 rounded-full bg-[#7C3AED] text-white font-label text-[12.5px] font-semibold hover:bg-[#6D28D9] transition-colors'
                                    }
                                >
                                    {applyPriceFix ? 'Kembali ke Kondisi Awal' : 'Simulasikan Koreksi +Rp 4.000'}
                                </button>
                            </div>

                            <div className="mt-4 flex flex-col gap-3">
                                {SIMULATOR_SKUS.map((sku) => {
                                    const margin = applyPriceFix ? sku.adjustedMargin : sku.baseMargin;
                                    const impact = applyPriceFix ? sku.adjustedGain : sku.baseGap;
                                    const isHealthy = margin >= 8;
                                    return (
                                        <div
                                            key={sku.sku}
                                            className="rounded-[16px] bg-[#E8DCC4]/55 p-4 flex items-center justify-between gap-4"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-mono text-[11px] text-[#355240]">{sku.sku}</p>
                                                <p className="font-label text-[14.5px] font-semibold truncate">
                                                    {sku.name}
                                                </p>
                                                <p className="font-mono text-[12px] text-[#355240] mt-0.5">
                                                    {applyPriceFix ? 'Estimasi Laba/Bln: ' : 'Kebocoran/Bln: '}
                                                    <span className="font-bold text-[#1F3D2B]">
                                                        <CountUpNumber
                                                            value={Math.abs(impact)}
                                                            prefix={impact >= 0 ? '+Rp ' : '-Rp '}
                                                            durationMs={750}
                                                        />
                                                    </span>
                                                </p>
                                            </div>
                                            <span
                                                className={`px-3 py-1 rounded-full font-mono text-[13px] font-bold shrink-0 tabular-nums ${
                                                    isHealthy
                                                        ? 'tag-healthy text-[#15473E]'
                                                        : 'tag-urgent text-[#7A1F1A]'
                                                }`}
                                            >
                                                <CountUpNumber
                                                    value={margin}
                                                    decimals={1}
                                                    prefix={margin > 0 ? '+' : ''}
                                                    suffix="%"
                                                    durationMs={750}
                                                />
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="order-1 lg:order-2 flex flex-col gap-6">
                            <div>
                                <span className="credix-tag">PAJAK &amp; PROFITABILITAS</span>
                                <h3 className="mt-4 font-display text-[28px] sm:text-[34px] font-medium leading-[1.2] tracking-[-0.02em]">
                                    Detektor Bleeding SKU &amp; Kepatuhan PMK 37/2025
                                </h3>
                                <p className="mt-3 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/80">
                                    Lindungi arus kas bersih dengan menghitung biaya iklan, afiliasi, serta akumulasi
                                    omzet lintas toko sebelum kewajiban PPh 22 terpotong mendadak.
                                </p>
                            </div>
                            <ul className="flex flex-col gap-4">
                                {TAX_MARGIN_CHECKLIST.map((item) => (
                                    <li key={item.code} className="flex items-start gap-3.5">
                                        <span
                                            aria-hidden="true"
                                            className="w-[28px] h-[28px] rounded-full bg-[#1F3D2B] text-[#FAF8F3] inline-flex items-center justify-center shrink-0 mt-0.5"
                                        >
                                            <span className="material-symbols-outlined text-[16px]">check</span>
                                        </span>
                                        <span className="font-body text-[15.5px] leading-[1.55] text-[#1F3D2B]/88">
                                            <strong className="font-mono text-[13px] mr-1.5 text-[#6D28D9]">
                                                {item.code}
                                            </strong>
                                            {item.text}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Reveal>
                </section>

                {/* 4. Credix /features Color System Showcase (2x5 Swatch Grid) + 3-Col Core Visual Cards */}
                <section className="credix-container py-12 sm:py-20">
                    <Reveal className="grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] gap-10 lg:gap-14 items-center">
                        <div>
                            <h2 className="font-display text-[28px] sm:text-[38px] font-medium leading-[1.2] tracking-[-0.02em]">
                                Sistem Visual Kontras Tinggi untuk Audit Keuangan Harian
                            </h2>
                            <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/78">
                                Palet Forest Green, Sand Beige, dan Electric Purple dipilih bukan sekadar estetika,
                                melainkan hierarki status kontras WCAG AA agar tim keuangan cepat membedakan pencairan
                                sehat, klaim SLA mendesak, dan keputusan gerbang AI.
                            </p>
                        </div>

                        <div className="grid grid-cols-5 gap-2.5 sm:gap-3.5">
                            {SYSTEM_SWATCHES.map((swatch) => (
                                <div
                                    key={swatch.hex}
                                    style={{ backgroundColor: swatch.hex }}
                                    className="h-[74px] sm:h-[88px] rounded-[12px] border border-[#1F3D2B]/14 p-2.5 flex flex-col justify-end"
                                >
                                    <span
                                        className={`font-mono text-[10px] sm:text-[11px] font-semibold leading-tight ${
                                            swatch.textDark ? 'text-[#1F3D2B]' : 'text-[#FAF8F3]'
                                        }`}
                                    >
                                        {swatch.hex}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </Reveal>

                    {/* 3-Column Feature Cards below Swatch Grid */}
                    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                icon: 'account_balance_wallet',
                                code: 'F2 · FORENSIK SALDO',
                                title: 'Bandingkan Ekspektasi vs Cair',
                                desc: 'Setiap invoice ditelusuri komponen harga jual, potongan layanan, voucher, hingga nilai akhir yang masuk ke rekening.',
                                metric: 'Rp 284,6 Jt',
                                sub: 'Total pencairan bersih terverifikasi',
                            },
                            {
                                icon: 'terminal',
                                code: 'F5 · SESI AGEN SSE',
                                title: 'Jejak Penalaran Transparan',
                                desc: 'Pengguna melihat langkah dekomposisi tugas dan argumen setiap pemanggilan tool secara langsung tanpa kotak hitam.',
                                metric: '6 / 6 Tool',
                                sub: 'Eksekusi berurutan dengan log lengkap',
                            },
                            {
                                icon: 'description',
                                code: 'F7 · ARSIP CORETAX',
                                title: 'Berkas Banding & Pajak 1-Klik',
                                desc: 'Setelah disetujui pada Gerbang HITL, mesin Rust menerbitkan berkas PDF banding dan CSV Coretax siap pakai.',
                                metric: 'PDF + CSV',
                                sub: 'Dibangun native Rust tanpa dependensi luar',
                            },
                        ].map((card, idx) => (
                            <Reveal
                                key={card.code}
                                delayMs={idx * 70}
                                className="rounded-[24px] bg-[#E8DCC4] border border-[#1F3D2B]/12 p-7 flex flex-col justify-between gap-6"
                            >
                                <div>
                                    <div className="w-11 h-11 rounded-[12px] bg-[#1F3D2B] text-[#E8DCC4] inline-flex items-center justify-center">
                                        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                                            {card.icon}
                                        </span>
                                    </div>
                                    <p className="mt-5 font-mono text-[11px] font-semibold tracking-[0.04em] text-[#6D28D9]">
                                        {card.code}
                                    </p>
                                    <h3 className="mt-1.5 font-display text-[22px] font-medium leading-[1.25]">
                                        {card.title}
                                    </h3>
                                    <p className="mt-2.5 font-body text-[15px] leading-[1.6] text-[#1F3D2B]/80">
                                        {card.desc}
                                    </p>
                                </div>
                                <div className="rounded-[16px] bg-[#FAF8F3] border border-[#1F3D2B]/10 px-4 py-3.5">
                                    <p className="font-mono text-[20px] font-bold">{card.metric}</p>
                                    <p className="font-body text-[12.5px] text-[#355240] mt-0.5">{card.sub}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </section>

                {/* 5. Signature Credix /features Vertical Interactive Tabs (18px Purple Active Edge Bar) */}
                <section id="gerbang-fitur" className="credix-container py-16 sm:py-24 scroll-mt-[90px]">
                    <Reveal className="max-w-[760px]">
                        <span className="credix-tag">ARSITEKTUR AGEN AI</span>
                        <h2 className="mt-4 font-display text-[32px] sm:text-[46px] font-medium leading-[1.18] tracking-[-0.02em]">
                            Empat Pilar Kolaborasi Agen AI dan Kendali Manusia
                        </h2>
                        <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/78">
                            Pilih pilar di sisi kiri untuk memeriksa cara KawalCair memenuhi standar eksekusi tool,
                            otonomi terukur, dan persetujuan manusia pada setiap alur kerja.
                        </p>
                    </Reveal>

                    <div className="mt-10 grid grid-cols-1 lg:grid-cols-[0.42fr_0.58fr] gap-6 lg:gap-8 items-stretch">
                        {/* Left Vertical Tab Menu */}
                        <div
                            role="tablist"
                            aria-label="Empat pilar arsitektur KawalCair"
                            className="flex flex-col gap-3.5"
                        >
                            {PILLAR_TABS.map((tab) => {
                                const isActive = tab.key === activePillar;
                                return (
                                    <button
                                        key={tab.key}
                                        id={`pillar-tab-${tab.key}`}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-controls={`pillar-panel-${tab.key}`}
                                        onClick={() => setActivePillar(tab.key)}
                                        className={
                                            isActive
                                                ? 'relative overflow-hidden text-left rounded-[16px] bg-[#1F3D2B] text-[#FAF8F3] pt-7 pb-6 px-6 lg:py-6 lg:pl-10 lg:pr-6 transition-all duration-300 credix-shadow'
                                                : 'relative overflow-hidden text-left rounded-[16px] bg-[#E8DCC4] text-[#1F3D2B] py-5 px-6 hover:bg-[#DFD0B2] transition-colors duration-300'
                                        }
                                    >
                                        {isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-x-0 top-0 h-[12px] lg:inset-y-0 lg:right-auto lg:left-0 lg:h-auto lg:w-[18px] bg-[#8B5CF6]"
                                            />
                                        )}
                                        <span className="block font-display text-[19px] sm:text-[21px] font-medium leading-[1.25]">
                                            {tab.title}
                                        </span>
                                        <span
                                            className={
                                                isActive
                                                    ? 'block mt-2.5 font-body text-[14.5px] leading-[1.55] text-[#E8DCC4]/92'
                                                    : 'block mt-1.5 font-body text-[14px] leading-[1.5] text-[#1F3D2B]/74'
                                            }
                                        >
                                            {tab.shortDesc}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Right Tab Panel (rounded-[36px] Credix panel) */}
                        <div
                            key={currentPillar.key}
                            id={`pillar-panel-${currentPillar.key}`}
                            role="tabpanel"
                            aria-labelledby={`pillar-tab-${currentPillar.key}`}
                            className="kc-tab-enter rounded-[32px] sm:rounded-[36px] bg-[#E8DCC4] border border-[#1F3D2B]/14 p-6 sm:p-10 flex flex-col justify-between gap-7"
                        >
                            <div>
                                <span className="inline-flex px-3.5 py-1 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-mono text-[11.5px] font-semibold">
                                    {currentPillar.badge}
                                </span>
                                <h3 className="mt-4 font-display text-[26px] sm:text-[32px] font-medium leading-[1.2] tracking-[-0.02em]">
                                    {currentPillar.heading}
                                </h3>
                                <p className="mt-3 font-body text-[15.5px] leading-[1.6] text-[#1F3D2B]/80">
                                    {currentPillar.summary}
                                </p>

                                <div className="mt-6 flex flex-col gap-3">
                                    {currentPillar.items.map((item) => (
                                        <div
                                            key={item.code}
                                            className="rounded-[18px] bg-[#FAF8F3] border border-[#1F3D2B]/12 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2.5 flex-wrap">
                                                    <span className="font-mono text-[11px] font-bold text-[#6D28D9]">
                                                        {item.code}
                                                    </span>
                                                    <span className="font-mono text-[13.5px] font-semibold text-[#1F3D2B] break-all">
                                                        {item.label}
                                                    </span>
                                                </div>
                                                <p className="mt-1 font-body text-[13.5px] text-[#355240]">
                                                    {item.meta}
                                                </p>
                                            </div>
                                            <span className="self-start sm:self-center px-3 py-1 rounded-full bg-[#E8DCC4] font-mono text-[11px] font-semibold text-[#1F3D2B] shrink-0">
                                                {item.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1F3D2B]/14">
                                <p className="font-body text-[13.5px] text-[#1F3D2B]/78">
                                    Seluruh mekanisme ini dapat diuji langsung melalui Judge Sandbox.
                                </p>
                                <button
                                    type="button"
                                    disabled={entering}
                                    onClick={enterSandbox}
                                    className="credix-btn-solid"
                                >
                                    {entering ? 'Memuat...' : 'Jalankan di Sandbox'}
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 6. Lower Full-Width Feature Card + 2-Col Simple Cards */}
                <section className="credix-container pb-16 sm:pb-24">
                    <Reveal className="rounded-[24px] bg-[#E8DCC4] border border-[#1F3D2B]/12 p-7 sm:p-[50px] grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
                        <div>
                            <span className="credix-tag">PMK 37/2025 · KUOTA OMZET</span>
                            <h2 className="mt-4 font-display text-[28px] sm:text-[36px] font-medium leading-[1.2] tracking-[-0.02em]">
                                Pengawal Ambang Omzet Rp 500 Juta/Tahun Lintas Marketplace
                            </h2>
                            <p className="mt-3 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/80">
                                UMKM dengan banyak toko sering terlambat menyadari akumulasi omzet gabungan telah
                                mendekati ambang pemungutan PPh Pasal 22 sebesar 0,5%. KawalCair menghitungnya secara
                                real-time sekaligus menyiapkan surat pernyataan bebas potong saat masih di bawah batas.
                            </p>
                        </div>

                        <div className="rounded-[22px] bg-[#FAF8F3] border border-[#1F3D2B]/14 p-6">
                            <div className="flex items-end justify-between gap-4">
                                <div>
                                    <p className="font-label text-[12px] text-[#355240]">
                                        Akumulasi Omzet Bruto Tahun Berjalan
                                    </p>
                                    <p className="mt-1 font-mono text-[26px] font-bold tabular-nums">
                                        <CountUpNumber value={448_500_000} prefix="Rp " durationMs={1150} />
                                    </p>
                                </div>
                                <span className="font-mono text-[22px] font-bold text-[#6D28D9] tabular-nums">
                                    <CountUpNumber value={89.7} decimals={1} suffix="%" durationMs={1150} />
                                </span>
                            </div>
                            <div
                                role="progressbar"
                                aria-label="Persentase kuota bebas potong PMK 37/2025"
                                aria-valuenow={90}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                className="mt-4 h-3 rounded-full bg-[#E8DCC4] overflow-hidden"
                            >
                                <div className="h-full w-[89.7%] rounded-full bg-[#7C3AED]" />
                            </div>
                            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                                <div className="rounded-[12px] bg-[#E8DCC4]/60 p-3">
                                    <p className="font-label text-[11px] text-[#355240]">Shopee</p>
                                    <p className="font-mono text-[13px] font-bold mt-0.5">Rp 214,2 Jt</p>
                                </div>
                                <div className="rounded-[12px] bg-[#E8DCC4]/60 p-3">
                                    <p className="font-label text-[11px] text-[#355240]">TikTok</p>
                                    <p className="font-mono text-[13px] font-bold mt-0.5">Rp 152,8 Jt</p>
                                </div>
                                <div className="rounded-[12px] bg-[#E8DCC4]/60 p-3">
                                    <p className="font-label text-[11px] text-[#355240]">Tokopedia</p>
                                    <p className="font-mono text-[13px] font-bold mt-0.5">Rp 81,5 Jt</p>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    {/* 2-Column Simple Cards */}
                    <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-7">
                        <Reveal className="rounded-[24px] bg-[#E8DCC4] border border-[#1F3D2B]/12 p-7 sm:p-10 flex flex-col justify-between gap-6">
                            <div>
                                <div className="w-12 h-12 rounded-[14px] bg-[#1F3D2B] text-[#E8DCC4] inline-flex items-center justify-center">
                                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                                        picture_as_pdf
                                    </span>
                                </div>
                                <h3 className="mt-5 font-display text-[24px] sm:text-[28px] font-medium leading-[1.2]">
                                    Generator PDF Banding &amp; CSV Coretax Native Rust
                                </h3>
                                <p className="mt-3 font-body text-[15.5px] leading-[1.6] text-[#1F3D2B]/80">
                                    Setiap paket banding PDF 1.4 dan CSV rekonsiliasi e-Bupot dihasilkan langsung oleh
                                    server Rust tanpa pihak ketiga, menjaga kerahasiaan data transaksi UMKM tetap di
                                    dalam sistem sendiri.
                                </p>
                            </div>
                            <Link
                                href="/blog"
                                className="inline-flex items-center gap-1.5 font-label text-[15px] font-semibold text-[#1F3D2B] underline underline-offset-4 hover:text-[#6D28D9] transition-colors"
                            >
                                Baca panduan format dokumen
                            </Link>
                        </Reveal>

                        <Reveal
                            delayMs={80}
                            className="rounded-[24px] bg-[#E8DCC4] border border-[#1F3D2B]/12 p-7 sm:p-10 flex flex-col justify-between gap-6"
                        >
                            <div>
                                <div className="w-12 h-12 rounded-[14px] bg-[#7C3AED] text-white inline-flex items-center justify-center">
                                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                                        admin_panel_settings
                                    </span>
                                </div>
                                <h3 className="mt-5 font-display text-[24px] sm:text-[28px] font-medium leading-[1.2]">
                                    Kontrol Akses 4 Peran Tim Operasional UMKM
                                </h3>
                                <p className="mt-3 font-body text-[15.5px] leading-[1.6] text-[#1F3D2B]/80">
                                    Pemisahan hak akses ketat antara Owner, Admin Keuangan, Admin Gudang, dan Akuntan
                                    Eksternal. Uji langsung pergantian peran di Judge Sandbox untuk melihat proteksi
                                    HTTP 403 bekerja.
                                </p>
                            </div>
                            <Link
                                href="/about"
                                className="inline-flex items-center gap-1.5 font-label text-[15px] font-semibold text-[#1F3D2B] underline underline-offset-4 hover:text-[#6D28D9] transition-colors"
                            >
                                Kenali tim &amp; peta jalan KawalCair
                            </Link>
                        </Reveal>
                    </div>
                </section>

                {/* 7. Overlapping Dark CTA Banner */}
                <CredixCtaBanner onEnterSandbox={enterSandbox} enteringSandbox={entering} />
            </main>

            <CredixFooter withOverlapOffset onEnterSandbox={enterSandbox} />
        </div>
    );
}
