import { Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { KawalCairLogo } from './KawalCairLogo';

interface CredixFooterProps {
    withOverlapOffset?: boolean;
    onEnterSandbox?: () => void;
}

export function CredixFooter({ withOverlapOffset = false, onEnterSandbox }: CredixFooterProps) {
    const [email, setEmail] = useState('');

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = email.trim();
        router.get(trimmed ? `/register?email=${encodeURIComponent(trimmed)}` : '/register');
    };

    const triggerSandbox = () => {
        if (onEnterSandbox) {
            onEnterSandbox();
            return;
        }
        router.post('/sandbox/enter', { role: 'owner' });
    };

    return (
        <footer
            className={`bg-[#E8DCC4] text-[#1F3D2B] pb-[36px] ${
                withOverlapOffset ? 'pt-[240px] lg:pt-[330px]' : 'pt-[72px]'
            }`}
        >
            <div className="credix-container flex flex-col lg:flex-row justify-between gap-12">
                <div className="w-full max-w-[350px] flex flex-col gap-3.5">
                    <KawalCairLogo variant="adaptive" />
                    <h2 className="mt-1 font-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1F3D2B]">
                        Mulai Audit Toko Anda
                    </h2>
                    <form onSubmit={handleSubmit} className="relative w-full max-w-[350px] flex items-center">
                        <label htmlFor="credix-footer-email" className="sr-only">
                            Email bisnis untuk mendaftar KawalCair
                        </label>
                        <input
                            id="credix-footer-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="email@usahaanda.id"
                            className="credix-footer-input w-full pr-[112px]"
                        />
                        <button
                            type="submit"
                            className="absolute right-[4px] h-[43px] px-5 rounded-full bg-[#1F3D2B] text-[#FAF8F3] font-label text-[14px] font-medium hover:scale-105 transition-transform"
                        >
                            Daftar
                        </button>
                    </form>
                    <div className="mt-1 flex items-center gap-[26px]">
                        <Link
                            href="/features"
                            aria-label="Eksplorasi Fitur KawalCair"
                            className="text-[#1F3D2B] hover:text-[#6D28D9] transition-colors"
                        >
                            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                                auto_awesome_mosaic
                            </span>
                        </Link>
                        <Link
                            href="/blog"
                            aria-label="Wawasan dan Panduan"
                            className="text-[#1F3D2B] hover:text-[#6D28D9] transition-colors"
                        >
                            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                                article
                            </span>
                        </Link>
                        <Link
                            href="/contact"
                            aria-label="Hubungi Tim KawalCair"
                            className="text-[#1F3D2B] hover:text-[#6D28D9] transition-colors"
                        >
                            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                                mail
                            </span>
                        </Link>
                    </div>
                    <p className="mt-1 font-body text-[12.5px] leading-[1.55] text-[#1F3D2B]/78">
                        Alat bantu rekonsiliasi dan audit operasional UMKM, bukan pengganti konsultan pajak resmi.
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-[56px] gap-y-[32px]">
                    <div className="flex flex-col gap-[10px]">
                        <h3 className="font-display text-[20px] font-medium leading-[1.2] mb-1 text-[#1F3D2B]">
                            Halaman
                        </h3>
                        <Link
                            href="/"
                            className="font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Beranda
                        </Link>
                        <Link
                            href="/features"
                            className="font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Fitur Lengkap
                        </Link>
                        <Link
                            href="/about"
                            className="font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Tentang Kami
                        </Link>
                        <Link
                            href="/blog"
                            className="font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Wawasan
                        </Link>
                    </div>

                    <div className="flex flex-col gap-[10px]">
                        <h3 className="font-display text-[20px] font-medium leading-[1.2] mb-1 text-[#1F3D2B]">
                            Akses
                        </h3>
                        <Link
                            href="/contact"
                            className="font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Kontak &amp; FAQ
                        </Link>
                        <Link
                            href="/login"
                            className="font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Masuk
                        </Link>
                        <Link
                            href="/register"
                            className="font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Daftar UMKM
                        </Link>
                        <button
                            type="button"
                            onClick={triggerSandbox}
                            className="text-left font-body text-[15px] text-[#1F3D2B]/80 hover:text-[#1F3D2B] transition-colors"
                        >
                            Judge Sandbox
                        </button>
                    </div>

                    <div className="flex flex-col gap-[10px] col-span-2 sm:col-span-1">
                        <h3 className="font-display text-[20px] font-medium leading-[1.2] mb-1 text-[#1F3D2B]">
                            Kompetisi
                        </h3>
                        <span className="font-body text-[15px] text-[#1F3D2B]/80">Tech League 2026</span>
                        <span className="font-body text-[15px] text-[#1F3D2B]/80">GDGoC IPB</span>
                        <span className="font-body text-[15px] text-[#1F3D2B]/80">Software Dev</span>
                        <span className="font-body text-[15px] text-[#1F3D2B]/80">Univ. Siliwangi</span>
                    </div>
                </div>
            </div>

            <div className="credix-container">
                <div className="mt-[88px] lg:mt-[110px] pt-[34px] border-t-2 border-[#1F3D2B]/18 flex flex-col sm:flex-row items-center justify-between gap-3 text-[14px] sm:text-[16px] uppercase tracking-[0.03em] text-[#1F3D2B]/85">
                    <p>
                        DIBANGUN OLEH{' '}
                        <Link
                            href="/about"
                            className="text-[#1F3D2B] underline underline-offset-4 hover:text-[#6D28D9] transition-colors"
                        >
                            TIM UNIVERSITAS SILIWANGI
                        </Link>
                    </p>
                    <p>
                        TECH LEAGUE 2026 ·{' '}
                        <Link
                            href="/contact"
                            className="text-[#1F3D2B] underline underline-offset-4 hover:text-[#6D28D9] transition-colors"
                        >
                            HUBUNGI KAWALCAIR
                        </Link>
                    </p>
                </div>
            </div>
        </footer>
    );
}
