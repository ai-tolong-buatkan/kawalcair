import { Link, router } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import { CountUpNumber } from '../components/CountUpNumber';
import { CredixCtaBanner } from '../components/CredixCtaBanner';
import { CredixFooter } from '../components/CredixFooter';
import { CredixNavbar } from '../components/CredixNavbar';
import { useInViewReveal } from '../hooks/useScrollMotion';

interface AboutProps {
    signedIn: boolean;
    stats: {
        ordersAudited: number;
        storesConnected: number;
        gatesEnforced: number;
        coreFeatures: number;
        addonFeatures: number;
    };
}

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

const TEAM_MEMBERS = [
    {
        initials: 'FH',
        name: 'Muhammad Fikri Haikal',
        nim: '267006111030',
        role: 'Ketua Tim · Arsitektur Sistem & Agen AI',
        focus: 'Orkestrasi 6 tool Rust, SSE streaming, dan integrasi Gemini Live.',
        bg: 'bg-[#1F3D2B] text-[#FAF8F3]',
        accent: 'text-[#ACBD5E]',
    },
    {
        initials: 'KF',
        name: 'Mohammad Keanu Raadhia Fasya',
        nim: '267006111177',
        role: 'Backend Forensik & Basis Data MySQL',
        focus: 'Skema 17 tabel, logika RBAC 403, idempotensi 409, dan audit SHA-256.',
        bg: 'bg-[#294E38] text-[#FAF8F3]',
        accent: 'text-[#E8DCC4]',
    },
    {
        initials: 'WS',
        name: 'Wisnu',
        nim: '267006111029',
        role: 'Antarmuka Pengguna & Sistem Desain',
        focus: 'Desain Plus Jakarta Sans, antarmuka responsif Inertia React, dan aksesibilitas.',
        bg: 'bg-[#E8DCC4] text-[#1F3D2B]',
        accent: 'text-[#4A551F]',
    },
    {
        initials: 'UN',
        name: 'Uvi Nuraeni',
        nim: '267006111148',
        role: 'Riset Domain UMKM, Pajak & Pengujian',
        focus: 'Pemodelan aturan PMK 37/2025, skenario 450 order sandbox, dan validasi QA.',
        bg: 'bg-[#ACBD5E] text-[#1F3D2B]',
        accent: 'text-[#1F3D2B]',
    },
] as const;

const ROADMAP_ITEMS = [
    {
        phase: 'Fase 1 · Q1 2027',
        title: 'Konektor API Resmi Shopee, TikTok Shop & Tokopedia Open Platform',
        detail: 'Sinkronisasi mutasi settlement otomatis terjadwal tanpa perlu unggah CSV manual harian.',
        href: '/features',
    },
    {
        phase: 'Fase 2 · Q2 2027',
        title: 'Integrasi e-Bupot Coretax DJP & Rekonsiliasi Rekening Bank UMKM',
        detail: 'Pencocokan otomatis pencairan marketplace ke mutasi rekening bisnis dan bukti potong PPh 22.',
        href: '/blog',
    },
    {
        phase: 'Fase 3 · Q3 2027',
        title: 'Workspace Multi-Klien untuk Kantor Akuntan & Peringatan WhatsApp',
        detail: 'Satu panel kendali bagi konsultan keuangan untuk memantau puluhan entitas UMKM sekaligus.',
        href: '/register',
    },
    {
        phase: 'Fase 4 · Q4 2027',
        title: 'Program Uji Coba Terbuka 50 Seller UMKM Jawa Barat',
        detail: 'Validasi lapangan langsung bersama pelaku UMKM fashion, kuliner, dan kriya binaan lokal.',
        href: '/contact',
    },
] as const;

export default function About({ signedIn, stats }: AboutProps) {
    const [entering, setEntering] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);

    const enterSandbox = () => {
        setEntering(true);
        router.post('/sandbox/enter', { role: 'owner' }, { onFinish: () => setEntering(false) });
    };

    const metricsSlides = [
        {
            archetype: 'photo' as const,
            value: stats.ordersAudited,
            suffix: '+',
            label: 'Order Sandbox Ter-audit',
            desc: 'Dataset sintetis realistis lintas Shopee, TikTok Shop, dan Tokopedia siap diuji dewan juri.',
        },
        {
            archetype: 'sand' as const,
            value: 6,
            suffix: '',
            label: 'Tool Deterministik Rust',
            desc: 'Fungsi backend terprogram untuk menghitung selisih fee, margin SKU, dan pajak tanpa tebakan LLM.',
        },
        {
            archetype: 'forest' as const,
            value: stats.gatesEnforced,
            suffix: '',
            label: 'Gerbang Kendali HITL',
            desc: 'Gate A Sengketa, Gate B Koreksi Harga, dan Gate C Ekspor Pajak yang dikunci otorisasi manusia.',
        },
        {
            archetype: 'sand' as const,
            value: stats.coreFeatures + stats.addonFeatures,
            suffix: '',
            label: 'Modul Inti & Tambahan',
            desc: 'Delapan fitur inti F1 hingga F8 serta enam modul tambahan T1 hingga T6 yang berjalan terpadu.',
        },
        {
            archetype: 'forest' as const,
            value: 17,
            suffix: '',
            label: 'Tabel MySQL Terindeks',
            desc: 'Skema basis data produksi dengan buku besar audit append-only SHA-256 dan penjaga idempotensi.',
        },
        {
            archetype: 'photo' as const,
            value: 0,
            suffix: '%',
            label: 'Halusinasi Nominal Rupiah',
            desc: 'Seluruh angka pencairan, PPh 22, dan laba bersih dihitung mesin backend deterministik.',
        },
    ];

    const totalSlides = metricsSlides.length;
    const prevSlide = () => setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
    const nextSlide = () => setActiveSlide((prev) => (prev + 1) % totalSlides);

    const visibleIndices = [activeSlide, (activeSlide + 1) % totalSlides, (activeSlide + 2) % totalSlides];

    return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#1F3D2B]">
            <CredixNavbar
                mode="hero-overlay"
                activeRoute="about"
                signedIn={signedIn}
                onEnterSandbox={enterSandbox}
                enteringSandbox={entering}
            />

            <main>
                {/* 1. Credix /about Full-Bleed Photo Hero + Asymmetric Editorial Mosaic */}
                <section className="relative overflow-hidden">
                    <div className="relative">
                        <img
                            src="/images/credix/hero-canopy.jpg"
                            alt=""
                            aria-hidden="true"
                            width={1600}
                            height={900}
                            fetchPriority="high"
                            className="absolute inset-0 w-full h-[760px] object-cover object-center"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 h-[760px] bg-gradient-to-b from-[#13261B]/86 via-[#1F3D2B]/76 to-[#13261B]/68"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-[440px] h-[320px] credix-hero-fade"
                        />

                        <div className="credix-container relative z-10 pt-[132px] sm:pt-[154px] pb-10">
                            <div className="max-w-[820px]">
                                <h1 className="kc-load-1 font-display text-[32px] sm:text-[48px] lg:text-[60px] font-normal leading-[1.12] tracking-[-0.025em] text-[#FAF8F3] break-words">
                                    Merancang Kolaborasi Agen AI dan Manusia yang Dapat Diaudit
                                </h1>
                                <p className="kc-load-2 mt-5 font-body text-[16px] sm:text-[18px] leading-[1.6] text-[#E8DCC4]/95 max-w-[610px]">
                                    Nusawache dibangun oleh tim mahasiswa Universitas Siliwangi untuk menjawab masalah
                                    nyata UMKM multi-marketplace: potongan tersembunyi, retur COD, dan kepatuhan pajak
                                    PMK 37/2025.
                                </p>
                            </div>

                            {/* .about-hero Editorial 2-Col Mosaic */}
                            <div className="kc-load-3 mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-[1.06fr_0.94fr] gap-6 items-stretch">
                                <div className="flex flex-col gap-6">
                                    <div className="rounded-[25px] overflow-hidden border border-white/20 credix-shadow bg-[#13261B]">
                                        <img
                                            src="/images/credix/umkm-packing.jpg"
                                            alt="Pelaku UMKM memverifikasi paket kiriman dan bukti timbang sebelum diserahkan ke kurir"
                                            width={1200}
                                            height={750}
                                            className="w-full aspect-[16/10] object-cover"
                                        />
                                    </div>
                                    <div className="rounded-[25px] overflow-hidden border border-[#1F3D2B]/14 bg-[#E8DCC4]">
                                        <img
                                            src="/images/credix/umkm-ledger.jpg"
                                            alt="Meja rekonsiliasi keuangan UMKM untuk pencocokan laporan pencairan marketplace"
                                            width={1200}
                                            height={680}
                                            loading="lazy"
                                            className="w-full aspect-[16/9] object-cover"
                                        />
                                    </div>
                                </div>

                                {/* Tall .white-card-holder Sand Beige Manifesto Card */}
                                <div className="rounded-[25px] bg-[#E8DCC4] border border-[#1F3D2B]/14 p-8 sm:p-[40px] lg:pt-[180px] flex flex-col justify-between gap-10 credix-shadow">
                                    <div className="flex flex-col gap-5">
                                        <span className="credix-tag self-start">LATAR BELAKANG</span>
                                        <h2 className="font-display text-[28px] sm:text-[34px] font-medium leading-[1.2] tracking-[-0.02em]">
                                            Mengapa Chatbot Teks Saja Tidak Cukup untuk Keuangan UMKM
                                        </h2>
                                        <p className="font-body text-[16px] leading-[1.65] text-[#1F3D2B]/84">
                                            Banyak penjual daring baru sadar margin mereka tergerus setelah stok habis,
                                            karena data potongan layanan, kampanye diskon, retur COD, dan pungutan PPh
                                            22 tersebar di tiga portal berbeda. Model bahasa biasa tidak cukup karena
                                            rawan salah hitung dan tidak terhubung ke aksi nyata.
                                        </p>
                                        <p className="font-body text-[16px] leading-[1.65] text-[#1F3D2B]/84">
                                            Nusawache memisahkan tugas secara disiplin: mesin Rust menghitung setiap
                                            Rupiah secara deterministik, agen AI merencanakan alur kerja lintas 6 tool,
                                            dan pemilik usaha tetap menjadi validator akhir melalui 3 gerbang
                                            persetujuan.
                                        </p>
                                    </div>

                                    <div className="pt-6 border-t border-[#1F3D2B]/16 flex flex-wrap items-center justify-between gap-4">
                                        <div>
                                            <p className="font-mono text-[12px] font-bold text-[#4A551F]">
                                                TECH LEAGUE 2026 · GDGoC IPB
                                            </p>
                                            <p className="font-body text-[13.5px] text-[#1F3D2B]/78">
                                                Cabang Software Development
                                            </p>
                                        </div>
                                        <Link href="/features" className="credix-btn-solid">
                                            Eksplorasi Fitur
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Credix /about Giant-Number Horizontal Metrics Carousel */}
                <section className="credix-container py-20 sm:py-28">
                    <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="max-w-[680px]">
                            <span className="credix-tag">SKALA ARSITEKTUR</span>
                            <h2 className="mt-4 font-display text-[32px] sm:text-[46px] font-medium leading-[1.18] tracking-[-0.02em]">
                                Terukur dari Basis Data hingga Gerbang Kendali
                            </h2>
                        </div>
                        <p className="font-body text-[15.5px] leading-[1.6] text-[#1F3D2B]/78 max-w-[400px]">
                            Seluruh angka di bawah merujuk langsung pada arsitektur backend Laravel Rust dan dataset
                            Judge Sandbox yang terpasang.
                        </p>
                    </Reveal>

                    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                        {visibleIndices.map((slideIndex, position) => {
                            const slide = metricsSlides[slideIndex];
                            const isFeatured = position === 0;
                            const cardTheme =
                                slide.archetype === 'photo'
                                    ? 'credix-carousel-photo text-[#FAF8F3] border border-[#E8DCC4]/20'
                                    : slide.archetype === 'forest'
                                      ? 'bg-[#1F3D2B] text-[#FAF8F3] border border-[#E8DCC4]/16'
                                      : 'bg-[#E8DCC4] text-[#1F3D2B] border border-[#1F3D2B]/14';

                            const descClass = slide.archetype === 'sand' ? 'text-[#1F3D2B]/80' : 'text-[#E8DCC4]/90';

                            return (
                                <div
                                    key={`${slide.label}-${position}`}
                                    className={`rounded-[24px] p-8 sm:p-10 min-h-[300px] flex flex-col justify-between gap-6 transition-transform duration-500 ${cardTheme} ${
                                        isFeatured ? 'md:scale-[1.03] credix-shadow' : 'opacity-95'
                                    }`}
                                >
                                    <div>
                                        <p className="font-mono text-[60px] sm:text-[74px] font-bold leading-none tracking-[-0.04em] tabular-nums">
                                            <CountUpNumber
                                                value={slide.value}
                                                suffix={slide.suffix}
                                                durationMs={1000}
                                            />
                                        </p>
                                        <h3 className="mt-4 font-display text-[22px] font-medium leading-[1.25]">
                                            {slide.label}
                                        </h3>
                                    </div>
                                    <p className={`font-body text-[15px] leading-[1.6] ${descClass}`}>{slide.desc}</p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Exact Credix 76x46px Pill Arrows */}
                    <div className="mt-8 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2" aria-label="Indikator metrik aktif">
                            {metricsSlides.map((slide, idx) => (
                                <button
                                    key={slide.label}
                                    type="button"
                                    aria-label={`Tampilkan metrik ${slide.label}`}
                                    aria-pressed={idx === activeSlide}
                                    onClick={() => setActiveSlide(idx)}
                                    className={
                                        idx === activeSlide
                                            ? 'w-8 h-2.5 rounded-full bg-[#1F3D2B] transition-all'
                                            : 'w-2.5 h-2.5 rounded-full bg-[#1F3D2B]/25 hover:bg-[#98A84B] transition-all'
                                    }
                                />
                            ))}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                aria-label="Metrik sebelumnya"
                                onClick={prevSlide}
                                className="w-[76px] h-[46px] rounded-full bg-[#E8DCC4] border border-[#1F3D2B]/25 inline-flex items-center justify-center text-[#1F3D2B] hover:bg-[#1F3D2B] hover:text-[#FAF8F3] transition-colors"
                            >
                                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                    arrow_back
                                </span>
                            </button>
                            <button
                                type="button"
                                aria-label="Metrik berikutnya"
                                onClick={nextSlide}
                                className="w-[76px] h-[46px] rounded-full bg-[#1F3D2B] text-[#FAF8F3] inline-flex items-center justify-center hover:scale-105 transition-transform"
                            >
                                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                    arrow_forward
                                </span>
                            </button>
                        </div>
                    </div>
                </section>

                {/* 3. Credix /about Team Grid (Real 4 Universitas Siliwangi Members) */}
                <section className="credix-container py-12 sm:py-20">
                    <Reveal className="max-w-[740px]">
                        <span className="credix-tag">TIM PENGEMBANG</span>
                        <h2 className="mt-4 font-display text-[32px] sm:text-[46px] font-medium leading-[1.18] tracking-[-0.02em]">
                            Empat Mahasiswa Universitas Siliwangi di Balik Nusawache
                        </h2>
                        <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/78">
                            Seluruh arsitektur backend, desain antarmuka, dan pengujian skenario kompetisi dikerjakan
                            oleh tim lintas peran berikut.
                        </p>
                    </Reveal>

                    <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {TEAM_MEMBERS.map((member, idx) => (
                            <Reveal key={member.nim} delayMs={idx * 70} className="flex flex-col">
                                <div
                                    className={`rounded-[16px] aspect-[4/4.3] p-6 flex flex-col justify-between border border-[#1F3D2B]/14 ${member.bg}`}
                                >
                                    <span className={`font-mono text-[12px] font-semibold ${member.accent}`}>
                                        NIM {member.nim}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="font-display text-[56px] font-bold tracking-[-0.04em] leading-none"
                                    >
                                        {member.initials}
                                    </span>
                                    <span className="font-mono text-[11px] opacity-85">Universitas Siliwangi</span>
                                </div>
                                <h3 className="mt-4 font-display text-[20px] font-semibold leading-[1.25]">
                                    {member.name}
                                </h3>
                                <p className="mt-1 font-label text-[14.5px] font-medium text-[#4A551F]">
                                    {member.role}
                                </p>
                                <p className="mt-2 font-body text-[14px] leading-[1.55] text-[#1F3D2B]/76">
                                    {member.focus}
                                </p>
                            </Reveal>
                        ))}
                    </div>

                    {/* Team Statement + CTA Strip */}
                    <Reveal className="mt-14 pt-10 border-t border-[#1F3D2B]/16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        <p className="font-display text-[22px] sm:text-[26px] font-medium leading-[1.3] max-w-[720px]">
                            Kami percaya kecerdasan buatan yang baik bukan menggantikan pemilik usaha, melainkan memberi
                            bukti akurat agar setiap keputusan bisnis diambil lebih cepat dan aman.
                        </p>
                        <Link href="/contact" className="credix-btn shrink-0">
                            Hubungi Tim Kami
                        </Link>
                    </Reveal>
                </section>

                {/* 4. Credix /about Sticky Asymmetric Split ("Peta Jalan Pengembangan") */}
                <section className="credix-container py-16 sm:py-24">
                    <div className="grid grid-cols-1 lg:grid-cols-[0.75fr_1fr] gap-10 lg:gap-16 items-start">
                        <Reveal className="lg:sticky lg:top-[104px]">
                            <span className="credix-tag">PETA JALAN</span>
                            <h2 className="mt-4 font-display text-[32px] sm:text-[44px] font-medium leading-[1.18] tracking-[-0.02em]">
                                Langkah Keberlanjutan Pasca-Kompetisi
                            </h2>
                            <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/78">
                                Arsitektur Nusawache disiapkan untuk bertumbuh dari prototipe kompetisi menjadi alat
                                operasional harian bagi seller UMKM dan mitra akuntan di seluruh Indonesia.
                            </p>
                        </Reveal>

                        <div className="flex flex-col">
                            {ROADMAP_ITEMS.map((item) => (
                                <Link
                                    key={item.phase}
                                    href={item.href}
                                    className="group border-b border-[#1F3D2B]/16 px-5 py-7 rounded-[16px] hover:bg-[#E8DCC4] transition-colors flex items-start justify-between gap-5"
                                >
                                    <div className="flex flex-col gap-1.5">
                                        <span className="font-mono text-[12px] font-semibold text-[#4A551F]">
                                            {item.phase}
                                        </span>
                                        <span className="font-display text-[20px] sm:text-[23px] font-medium leading-[1.3]">
                                            {item.title}
                                        </span>
                                        <span className="font-body text-[15px] leading-[1.55] text-[#1F3D2B]/76">
                                            {item.detail}
                                        </span>
                                    </div>
                                    <span
                                        aria-hidden="true"
                                        className="w-10 h-10 rounded-full border border-[#1F3D2B]/22 inline-flex items-center justify-center shrink-0 text-[#1F3D2B] group-hover:bg-[#1F3D2B] group-hover:text-[#FAF8F3] transition-colors mt-1"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">north_east</span>
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 5. Overlapping Dark CTA Banner */}
                <CredixCtaBanner onEnterSandbox={enterSandbox} enteringSandbox={entering} />
            </main>

            <CredixFooter withOverlapOffset onEnterSandbox={enterSandbox} />
        </div>
    );
}
