import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { useInViewReveal } from '../hooks/useScrollMotion';
import { CountUpNumber } from './CountUpNumber';

interface CredixCtaBannerProps {
    onEnterSandbox?: () => void;
    enteringSandbox?: boolean;
}

export function CredixCtaBanner({ onEnterSandbox, enteringSandbox = false }: CredixCtaBannerProps) {
    const [localLoading, setLocalLoading] = useState(false);
    const { ref, visible } = useInViewReveal<HTMLDivElement>();
    const isBusy = enteringSandbox || localLoading;

    const handleSandbox = () => {
        if (onEnterSandbox) {
            onEnterSandbox();
            return;
        }
        setLocalLoading(true);
        router.post('/sandbox/enter', { role: 'owner' }, { onFinish: () => setLocalLoading(false) });
    };

    return (
        <section className="credix-container pt-8 relative z-20 -mb-[200px] lg:-mb-[290px]">
            <div className="rounded-[32px] bg-[#1F3D2B] text-[#FAF8F3] overflow-hidden credix-shadow border border-[#E8DCC4]/15">
                <div className="p-8 sm:p-[60px] grid grid-cols-1 lg:grid-cols-[1fr_0.75fr] gap-8 items-end">
                    <h2 className="font-display text-[32px] sm:text-[48px] font-medium leading-[1.2] tracking-[-0.02em] text-[#FAF8F3]">
                        Kendalikan Setiap Rupiah Pencairan Toko Anda Hari Ini
                    </h2>
                    <div className="flex flex-col items-start gap-5">
                        <p className="font-body text-[16px] leading-[1.55] tracking-[0.015em] text-[#FAF8F3]/90">
                            Uji langsung dataset 450 order lintas Shopee, TikTok Shop, dan Tokopedia atau aktifkan
                            entitas UMKM Anda.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            <button type="button" disabled={isBusy} onClick={handleSandbox} className="credix-btn">
                                {isBusy ? 'Memuat...' : 'Mulai Sekarang'}
                            </button>
                            <Link href="/register" className="credix-btn-purple">
                                Daftar UMKM
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="px-6 sm:px-[60px] h-[200px] sm:h-[290px] overflow-hidden">
                    <div
                        ref={ref}
                        data-visible={visible ? 'true' : 'false'}
                        className="kc-reveal kc-reveal-cta rounded-t-[36px] credix-bezel border-b-0 pb-0"
                    >
                        <div className="rounded-t-[32px] bg-[#FAF8F3] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                            <div className="rounded-[20px] bg-[#E8DCC4]/75 p-5">
                                <p className="font-label text-[12px] text-[#355240]">Gate A · Sengketa Payout</p>
                                <p className="font-mono text-[22px] font-bold text-[#1F3D2B] mt-1 tabular-nums">
                                    <CountUpNumber value={2_184_000} prefix="Rp " durationMs={1100} />
                                </p>
                                <span className="inline-block mt-2 tag-urgent px-2.5 py-0.5 rounded-full font-mono text-[11px] text-[#7A1F1A]">
                                    Menunggu Owner
                                </span>
                            </div>
                            <div className="rounded-[20px] bg-[#E8DCC4]/75 p-5">
                                <p className="font-label text-[12px] text-[#355240]">Gate B · 3 SKU Rugi</p>
                                <p className="font-mono text-[22px] font-bold text-[#1F3D2B] mt-1 tabular-nums">
                                    <CountUpNumber
                                        value={9.8}
                                        decimals={1}
                                        prefix="+"
                                        suffix="% Margin"
                                        durationMs={1050}
                                    />
                                </p>
                                <span className="inline-block mt-2 tag-purple px-2.5 py-0.5 rounded-full font-mono text-[11px] text-[#4A551F]">
                                    Bisa Re-Plan
                                </span>
                            </div>
                            <div className="rounded-[20px] bg-[#E8DCC4]/75 p-5">
                                <p className="font-label text-[12px] text-[#355240]">Gate C · PMK 37/2025</p>
                                <p className="font-mono text-[22px] font-bold text-[#1F3D2B] mt-1 tabular-nums">
                                    <CountUpNumber value={89.7} decimals={1} suffix="% Kuota" durationMs={1150} />
                                </p>
                                <span className="inline-block mt-2 tag-healthy px-2.5 py-0.5 rounded-full font-mono text-[11px] text-[#15473E]">
                                    CSV Coretax Siap
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
