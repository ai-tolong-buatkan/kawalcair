import { Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { CredixFooter } from '../../components/CredixFooter';
import { CredixNavbar } from '../../components/CredixNavbar';

export default function Register() {
    const initialEmail =
        typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('email') ?? '') : '';

    const form = useForm({
        name: '',
        email: initialEmail,
        password: '',
        entity_name: '',
        tax_id: '',
        tax_status: 'under_500m' as 'under_500m' | 'pkp_over_500m',
        shopee: true,
        tiktok: true,
        tokopedia: true,
        load_sample: true,
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/register');
    };

    return (
        <div className="min-h-dvh bg-[#FAF8F3] text-[#1F3D2B] font-body flex flex-col">
            <CredixNavbar mode="solid" activeRoute="register" />

            <main className="flex-1 pt-[110px] sm:pt-[124px] pb-[84px]">
                <div className="credix-container flex flex-col items-center">
                    {/* Credix /contact-style Centered Header */}
                    <div className="flex flex-col items-center text-center gap-[9px]">
                        <span className="credix-tag">Aktivasi Entitas</span>
                        <h1 className="font-display text-[34px] sm:text-[48px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1F3D2B]">
                            Daftarkan UMKM Anda
                        </h1>
                        <p className="font-body text-[16px] leading-[1.55] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[540px]">
                            Lengkapi profil operasional untuk mengaktifkan audit pencairan dan pelindung pajak PMK
                            37/2025 lintas marketplace.
                        </p>
                    </div>

                    {/* Exact Credix /contact 850px Photo-Backed 2-Column Field Grid Card */}
                    <div className="mt-[44px] sm:mt-[54px] w-full max-w-[850px] rounded-[20px] p-[10px] sm:p-[29px] bg-[#1F3D2B] relative overflow-hidden credix-shadow">
                        <img
                            src="/images/credix/hero-canopy.jpg"
                            alt=""
                            width={1200}
                            height={720}
                            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
                        />
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#13261B]/62" />

                        <form
                            onSubmit={handleSubmit}
                            className="relative z-10 p-[18px] sm:p-[30px] flex flex-col gap-[18px]"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="reg-name"
                                        className="font-body text-[16px] font-medium text-[#FAF8F3]"
                                    >
                                        Nama Lengkap
                                    </label>
                                    <input
                                        id="reg-name"
                                        type="text"
                                        autoComplete="name"
                                        placeholder="Nama lengkap Anda"
                                        value={form.data.name}
                                        onChange={(event) => form.setData('name', event.target.value)}
                                        required
                                        className="credix-input-glass w-full"
                                    />
                                    {form.errors.name && (
                                        <span className="font-body text-[13px] text-[#F2B8B3]">{form.errors.name}</span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="reg-email"
                                        className="font-body text-[16px] font-medium text-[#FAF8F3]"
                                    >
                                        Email Bisnis
                                    </label>
                                    <input
                                        id="reg-email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="email@usahaanda.id"
                                        value={form.data.email}
                                        onChange={(event) => form.setData('email', event.target.value)}
                                        required
                                        className="credix-input-glass w-full"
                                    />
                                    {form.errors.email && (
                                        <span className="font-body text-[13px] text-[#F2B8B3]">
                                            {form.errors.email}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="reg-password"
                                        className="font-body text-[16px] font-medium text-[#FAF8F3]"
                                    >
                                        Kata Sandi (min. 8 karakter)
                                    </label>
                                    <input
                                        id="reg-password"
                                        type="password"
                                        autoComplete="new-password"
                                        minLength={8}
                                        value={form.data.password}
                                        onChange={(event) => form.setData('password', event.target.value)}
                                        required
                                        className="credix-input-glass w-full"
                                    />
                                    {form.errors.password && (
                                        <span className="font-body text-[13px] text-[#F2B8B3]">
                                            {form.errors.password}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="reg-entity"
                                        className="font-body text-[16px] font-medium text-[#FAF8F3]"
                                    >
                                        Nama Entitas Usaha
                                    </label>
                                    <input
                                        id="reg-entity"
                                        type="text"
                                        autoComplete="organization"
                                        placeholder="Nama toko atau CV Anda"
                                        value={form.data.entity_name}
                                        onChange={(event) => form.setData('entity_name', event.target.value)}
                                        required
                                        className="credix-input-glass w-full"
                                    />
                                </div>

                                <div className="flex flex-col gap-2 md:col-span-2">
                                    <label
                                        htmlFor="reg-npwp"
                                        className="font-body text-[16px] font-medium text-[#FAF8F3]"
                                    >
                                        NIK / NPWP 16 Digit (Pelacakan Agregat Rp 500 Jt/Thn)
                                    </label>
                                    <input
                                        id="reg-npwp"
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="16 digit NIK atau NPWP"
                                        value={form.data.tax_id}
                                        onChange={(event) => form.setData('tax_id', event.target.value)}
                                        required
                                        className="credix-input-glass w-full font-mono tabular-nums"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <span className="font-body text-[16px] font-medium text-[#FAF8F3]">
                                    Status Perpajakan (PMK 37/2025)
                                </span>
                                <div
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-full bg-white/10 border border-[#E8DCC4]/30"
                                    role="group"
                                    aria-label="Status Perpajakan"
                                >
                                    <button
                                        type="button"
                                        aria-pressed={form.data.tax_status === 'under_500m'}
                                        onClick={() => form.setData('tax_status', 'under_500m')}
                                        className={
                                            form.data.tax_status === 'under_500m'
                                                ? 'h-[40px] px-4 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-label text-[14px] font-semibold'
                                                : 'h-[40px] px-4 rounded-full font-label text-[14px] text-[#E8DCC4] hover:text-[#FAF8F3]'
                                        }
                                    >
                                        WP OP &lt; Rp 500 Jt/thn
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={form.data.tax_status === 'pkp_over_500m'}
                                        onClick={() => form.setData('tax_status', 'pkp_over_500m')}
                                        className={
                                            form.data.tax_status === 'pkp_over_500m'
                                                ? 'h-[40px] px-4 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-label text-[14px] font-semibold'
                                                : 'h-[40px] px-4 rounded-full font-label text-[14px] text-[#E8DCC4] hover:text-[#FAF8F3]'
                                        }
                                    >
                                        PKP / &gt; Rp 500 Jt
                                    </button>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <span className="font-body text-[16px] font-medium text-[#FAF8F3]">
                                    Kanal Marketplace Aktif
                                </span>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {(
                                        [
                                            { key: 'shopee', name: 'Shopee' },
                                            { key: 'tiktok', name: 'TikTok Shop' },
                                            { key: 'tokopedia', name: 'Tokopedia' },
                                        ] as const
                                    ).map((mp) => (
                                        <label
                                            key={mp.key}
                                            className="rounded-full bg-white/10 border border-[#E8DCC4]/30 px-4 py-2.5 flex items-center justify-between text-[#FAF8F3]"
                                        >
                                            <span className="font-label text-[14px] font-medium">{mp.name}</span>
                                            <input
                                                type="checkbox"
                                                checked={form.data[mp.key]}
                                                onChange={(event) => form.setData(mp.key, event.target.checked)}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-3 border-t border-[#E8DCC4]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <label className="inline-flex items-center gap-2.5">
                                    <input
                                        type="checkbox"
                                        checked={form.data.load_sample}
                                        onChange={(event) => form.setData('load_sample', event.target.checked)}
                                    />
                                    <span className="font-body text-[14px] text-[#E8DCC4]">
                                        Muat otomatis dataset sampel 450 order siap audit
                                    </span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="credix-btn sm:w-auto w-full"
                                >
                                    {form.processing ? 'Mengaktifkan...' : 'Aktifkan Ruang Kendali'}
                                </button>
                            </div>
                        </form>
                    </div>

                    <p className="mt-6 font-body text-[15px] text-[#1F3D2B]/80">
                        Sudah memiliki akun?{' '}
                        <Link
                            href="/login"
                            className="font-semibold text-[#1F3D2B] underline underline-offset-4 hover:text-[#4A551F]"
                        >
                            Masuk ke Nusawache
                        </Link>
                    </p>
                </div>
            </main>

            <CredixFooter />
        </div>
    );
}
