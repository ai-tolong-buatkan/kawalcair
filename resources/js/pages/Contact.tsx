import { router, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { CredixCtaBanner } from '../components/CredixCtaBanner';
import { CredixFooter } from '../components/CredixFooter';
import { CredixNavbar } from '../components/CredixNavbar';
import { FaqStackingCards } from '../components/FaqStackingCards';

interface ContactProps {
    signedIn: boolean;
}

const CONTACT_FAQS = [
    {
        q: 'Apakah saya bisa menguji KawalCair tanpa mengunggah data toko sendiri?',
        a: 'Ya. Klik tombol Coba Sandbox di navbar atau bagian bawah halaman untuk langsung masuk ke Judge Sandbox berisi 450 order sintetis lintas Shopee, TikTok Shop, dan Tokopedia lengkap dengan 3 gerbang persetujuan HITL.',
    },
    {
        q: 'Apakah KawalCair membutuhkan kunci API Google Gemini agar bisa berjalan?',
        a: 'Tidak wajib. Bila kunci GEMINI_API_KEY diisi di server, agen berjalan dalam mode Gemini Live Function Calling. Bila kosong, sistem otomatis beralih ke Deterministic Fallback Orchestrator yang menjalankan seluruh 6 tool Rust secara identik.',
    },
    {
        q: 'Bagaimana pembagian hak akses antar peran pengguna di KawalCair?',
        a: 'Terdapat empat peran: Owner (akses penuh dan pengesahan Gate A, B, C), Admin Keuangan (audit dan draf Gate B), Admin Gudang (unggah bukti timbang ke Evidence Vault), serta Akuntan Eksternal (reviu dan finalisasi CSV Coretax Gate C). Aksi di luar peran ditolak server dengan HTTP 403.',
    },
    {
        q: 'Apakah KawalCair menggantikan peran konsultan pajak resmi?',
        a: 'Tidak. KawalCair adalah alat bantu operasional untuk forensik selisih payout, pemantauan kuota omzet Rp 500 juta PMK 37/2025, dan penyusunan CSV e-Bupot Coretax. Keputusan pelaporan pajak final tetap berada di tangan pemilik usaha atau konsultan pajak.',
    },
    {
        q: 'Siapa yang dapat dihubungi untuk pertanyaan demo Tech League 2026?',
        a: 'Gunakan formulir kontak di atas untuk menghubungi Tim KawalCair Universitas Siliwangi (Muhammad Fikri Haikal, Mohammad Keanu Raadhia Fasya, Wisnu, dan Uvi Nuraeni). Kami siap membantu verifikasi teknis maupun sesi uji coba langsung.',
    },
] as const;

export default function Contact({ signedIn }: ContactProps) {
    const page = usePage();
    const contactSent = typeof page.flash?.contact_sent === 'string' ? page.flash.contact_sent : null;

    const [entering, setEntering] = useState(false);

    const form = useForm({
        first_name: '',
        last_name: '',
        email: '',
        message: '',
        agreed: true,
    });

    const enterSandbox = () => {
        setEntering(true);
        router.post('/sandbox/enter', { role: 'owner' }, { onFinish: () => setEntering(false) });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/contact', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('first_name', 'last_name', 'email', 'message');
            },
        });
    };

    return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#1F3D2B]">
            <CredixNavbar
                mode="solid"
                activeRoute="contact"
                signedIn={signedIn}
                onEnterSandbox={enterSandbox}
                enteringSandbox={entering}
            />

            <main>
                {/* 1. Credix /contact Centered Header */}
                <section className="credix-container pt-[134px] sm:pt-[152px] pb-12">
                    <div className="max-w-[680px] mx-auto text-center">
                        <span className="kc-load-1 credix-tag">KONTAK</span>
                        <h1 className="kc-load-2 mt-4 font-display text-[38px] sm:text-[48px] font-medium leading-[1.15] tracking-[-0.025em]">
                            Hubungi Tim KawalCair
                        </h1>
                        <p className="kc-load-3 mt-4 font-body text-[16px] sm:text-[17px] leading-[1.6] text-[#1F3D2B]/78">
                            Diskusikan kebutuhan rekonsiliasi toko, integrasi CSV marketplace, atau pengujian teknis
                            arsitektur agen AI langsung bersama tim pengembang kami.
                        </p>
                    </div>

                    {/* 2. Centered 850px Photo-Backed Dark Form Card (exact Credix /contact .contact-form-wrapper) */}
                    <div className="kc-load-4 mt-10 max-w-[850px] mx-auto rounded-[20px] overflow-hidden relative credix-shadow border border-[#1F3D2B]/20 p-[10px] sm:p-[29px]">
                        <img
                            src="/images/credix/hero-canopy.jpg"
                            alt=""
                            aria-hidden="true"
                            width={1400}
                            height={900}
                            fetchPriority="high"
                            className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-br from-[#13261B]/88 via-[#1F3D2B]/84 to-[#13261B]/90"
                        />

                        <div className="relative z-10 p-5 sm:p-7">
                            {contactSent && (
                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="mb-6 rounded-[14px] bg-[#E8DCC4] text-[#1F3D2B] px-5 py-4 flex items-start gap-3 border border-[#1F3D2B]/20"
                                >
                                    <span
                                        className="material-symbols-outlined text-[22px] text-[#1F3D2B] shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    >
                                        check_circle
                                    </span>
                                    <p className="font-body text-[15px] font-medium leading-[1.5]">{contactSent}</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor="contact-first-name"
                                            className="font-label text-[13.5px] font-semibold text-[#FAF8F3]"
                                        >
                                            Nama Depan
                                        </label>
                                        <input
                                            id="contact-first-name"
                                            name="first_name"
                                            type="text"
                                            required
                                            autoComplete="given-name"
                                            value={form.data.first_name}
                                            onChange={(e) => form.setData('first_name', e.target.value)}
                                            placeholder="Nama depan Anda"
                                            aria-invalid={Boolean(form.errors.first_name)}
                                            className="credix-input-glass w-full"
                                        />
                                        {form.errors.first_name && (
                                            <p role="alert" className="font-body text-[13px] text-[#F2B8B3]">
                                                {form.errors.first_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor="contact-last-name"
                                            className="font-label text-[13.5px] font-semibold text-[#FAF8F3]"
                                        >
                                            Nama Belakang
                                        </label>
                                        <input
                                            id="contact-last-name"
                                            name="last_name"
                                            type="text"
                                            required
                                            autoComplete="family-name"
                                            value={form.data.last_name}
                                            onChange={(e) => form.setData('last_name', e.target.value)}
                                            placeholder="Nama belakang Anda"
                                            aria-invalid={Boolean(form.errors.last_name)}
                                            className="credix-input-glass w-full"
                                        />
                                        {form.errors.last_name && (
                                            <p role="alert" className="font-body text-[13px] text-[#F2B8B3]">
                                                {form.errors.last_name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="contact-email"
                                        className="font-label text-[13.5px] font-semibold text-[#FAF8F3]"
                                    >
                                        Alamat Email
                                    </label>
                                    <input
                                        id="contact-email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                        placeholder="nama@usahaanda.id"
                                        aria-invalid={Boolean(form.errors.email)}
                                        className="credix-input-glass w-full"
                                    />
                                    {form.errors.email && (
                                        <p role="alert" className="font-body text-[13px] text-[#F2B8B3]">
                                            {form.errors.email}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="contact-message"
                                        className="font-label text-[13.5px] font-semibold text-[#FAF8F3]"
                                    >
                                        Pesan
                                    </label>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        required
                                        rows={6}
                                        value={form.data.message}
                                        onChange={(e) => form.setData('message', e.target.value)}
                                        placeholder="Tuliskan pertanyaan mengenai fitur forensik, PMK 37/2025, atau demo Judge Sandbox..."
                                        aria-invalid={Boolean(form.errors.message)}
                                        className="credix-textarea-glass w-full min-h-[190px] resize-y"
                                    />
                                    {form.errors.message && (
                                        <p role="alert" className="font-body text-[13px] text-[#F2B8B3]">
                                            {form.errors.message}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                                    <label
                                        htmlFor="contact-agreed"
                                        className="inline-flex items-start sm:items-center gap-3 font-body text-[14px] text-[#E8DCC4] select-none"
                                    >
                                        <input
                                            id="contact-agreed"
                                            name="agreed"
                                            type="checkbox"
                                            checked={form.data.agreed}
                                            onChange={(e) => form.setData('agreed', e.target.checked)}
                                            className="mt-0.5 sm:mt-0 shrink-0"
                                        />
                                        <span>Saya setuju tim KawalCair menghubungi saya melalui email di atas.</span>
                                    </label>

                                    <button type="submit" disabled={form.processing} className="credix-btn shrink-0">
                                        {form.processing ? 'Mengirim...' : 'Kirim Pesan'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </section>

                {/* 3. FAQ Stacking Cards (max-w-850px) */}
                <section className="credix-container py-16 sm:py-24">
                    <div className="max-w-[850px] mx-auto">
                        <div className="text-center mb-10">
                            <span className="credix-tag">FAQ</span>
                            <h2 className="mt-4 font-display text-[30px] sm:text-[42px] font-medium leading-[1.2] tracking-[-0.02em]">
                                Pertanyaan yang Sering Diajukan
                            </h2>
                        </div>

                        <FaqStackingCards
                            items={CONTACT_FAQS}
                            ctaTitle="Ingin mencoba langsung 450 order sandbox?"
                            ctaSubtitle="Masuk sekali klik tanpa registrasi dan uji 3 gerbang HITL."
                            ctaLabel="Masuk Judge Sandbox"
                            ctaBusy={entering}
                            ctaBusyLabel="Memuat..."
                            onCtaClick={enterSandbox}
                            defaultOpenIndex={null}
                        />
                    </div>
                </section>

                {/* 4. Overlapping Dark CTA Banner */}
                <CredixCtaBanner onEnterSandbox={enterSandbox} enteringSandbox={entering} />
            </main>

            <CredixFooter withOverlapOffset onEnterSandbox={enterSandbox} />
        </div>
    );
}
