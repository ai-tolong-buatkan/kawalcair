import { Link, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { CredixFooter } from '../../components/CredixFooter';
import { CredixNavbar } from '../../components/CredixNavbar';

const SANDBOX_CHIPS = [
    { key: 'owner', label: 'Owner' },
    { key: 'finance_admin', label: 'Admin' },
    { key: 'warehouse_admin', label: 'Gudang' },
    { key: 'accountant', label: 'Akuntan' },
] as const;

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [selectedRole, setSelectedRole] = useState<string>('owner');
    const [enteringSandbox, setEnteringSandbox] = useState(false);

    const form = useForm({
        email: 'keuangan@fesyen-nusantara.id',
        password: 'password123',
        remember: true,
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/login');
    };

    const handleEnterSandbox = () => {
        setEnteringSandbox(true);
        router.post('/sandbox/enter', { role: selectedRole }, { onFinish: () => setEnteringSandbox(false) });
    };

    return (
        <div className="min-h-dvh bg-[#FAF8F3] text-[#1F3D2B] font-body flex flex-col">
            <CredixNavbar
                mode="solid"
                activeRoute="login"
                onEnterSandbox={handleEnterSandbox}
                enteringSandbox={enteringSandbox}
            />

            <main className="flex-1 pt-[110px] sm:pt-[124px] pb-[84px]">
                <div className="credix-container flex flex-col items-center">
                    {/* Credix /contact-style Centered Header */}
                    <div className="flex flex-col items-center text-center gap-[9px]">
                        <span className="credix-tag">Ruang Kendali</span>
                        <h1 className="font-display text-[34px] sm:text-[48px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1F3D2B]">
                            Masuk ke Nusawache
                        </h1>
                        <p className="font-body text-[16px] leading-[1.55] tracking-[0.02em] text-[#1F3D2B]/80 max-w-[520px]">
                            Kelola audit pencairan lintas marketplace, kepatuhan PMK 37/2025, dan otorisasi HITL dalam
                            satu ruang kerja.
                        </p>
                    </div>

                    {/* Credix /contact-style Photo-Backed Dark Form Card */}
                    <div className="mt-[44px] sm:mt-[54px] w-full max-w-[640px] rounded-[20px] p-[10px] sm:p-[28px] bg-[#1F3D2B] relative overflow-hidden credix-shadow">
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
                            className="relative z-10 p-[18px] sm:p-[28px] flex flex-col gap-[18px]"
                        >
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor="login-email"
                                    className="font-body text-[16px] font-medium text-[#FAF8F3]"
                                >
                                    Email Bisnis
                                </label>
                                <input
                                    id="login-email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                    placeholder="email@usahaanda.id"
                                    required
                                    className="credix-input-glass w-full"
                                />
                                {form.errors.email && (
                                    <span className="font-body text-[13px] text-[#F2B8B3]">{form.errors.email}</span>
                                )}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor="password-input"
                                    className="font-body text-[16px] font-medium text-[#FAF8F3]"
                                >
                                    Kata Sandi
                                </label>
                                <div className="relative">
                                    <input
                                        id="password-input"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={form.data.password}
                                        onChange={(event) => form.setData('password', event.target.value)}
                                        required
                                        className="credix-input-glass w-full pr-12"
                                    />
                                    <button
                                        id="toggle-pw"
                                        type="button"
                                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                        aria-pressed={showPassword}
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#E8DCC4] hover:text-[#FAF8F3]"
                                    >
                                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                            {showPassword ? 'visibility_off' : 'visibility'}
                                        </span>
                                    </button>
                                </div>
                                {form.errors.password && (
                                    <span className="font-body text-[13px] text-[#F2B8B3]">{form.errors.password}</span>
                                )}
                            </div>

                            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <label className="inline-flex items-center gap-2.5 text-[#FAF8F3]">
                                    <input
                                        type="checkbox"
                                        checked={form.data.remember}
                                        onChange={(event) => form.setData('remember', event.target.checked)}
                                    />
                                    <span className="font-body text-[14px] text-[#E8DCC4]">Ingat sesi 30 hari</span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="credix-btn sm:w-auto w-full"
                                >
                                    {form.processing ? 'Memverifikasi...' : 'Masuk'}
                                </button>
                            </div>

                            {/* Judge Sandbox Quick Bar */}
                            <div className="mt-2 pt-5 border-t border-[#E8DCC4]/25 flex flex-col gap-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-label text-[13px] font-semibold text-[#FAF8F3]">
                                        Judge Sandbox (450 Order)
                                    </span>
                                    <button
                                        type="button"
                                        disabled={enteringSandbox}
                                        onClick={handleEnterSandbox}
                                        className="font-label text-[13px] font-semibold text-[#E8DCC4] underline underline-offset-4 decoration-[#ACBD5E] hover:text-[#FAF8F3] disabled:opacity-60"
                                    >
                                        {enteringSandbox ? 'Memuat...' : 'Masuk Tanpa Akun'}
                                    </button>
                                </div>
                                <div
                                    className="grid grid-cols-4 gap-1.5 p-1 rounded-full bg-white/10 border border-[#E8DCC4]/25"
                                    role="group"
                                    aria-label="Pilih peran sandbox"
                                >
                                    {SANDBOX_CHIPS.map((chip) => {
                                        const isActive = chip.key === selectedRole;
                                        return (
                                            <button
                                                key={chip.key}
                                                type="button"
                                                aria-pressed={isActive}
                                                onClick={() => setSelectedRole(chip.key)}
                                                className={
                                                    isActive
                                                        ? 'py-1.5 rounded-full bg-[#ACBD5E] text-[#1F3D2B] font-label text-[12px] font-semibold'
                                                        : 'py-1.5 rounded-full font-label text-[12px] text-[#E8DCC4] hover:text-[#FAF8F3]'
                                                }
                                            >
                                                {chip.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </form>
                    </div>

                    <p className="mt-6 font-body text-[15px] text-[#1F3D2B]/80">
                        Belum punya akun?{' '}
                        <Link
                            href="/register"
                            className="font-semibold text-[#1F3D2B] underline underline-offset-4 hover:text-[#4A551F]"
                        >
                            Daftar UMKM
                        </Link>
                    </p>
                </div>
            </main>

            <CredixFooter onEnterSandbox={handleEnterSandbox} />
        </div>
    );
}
