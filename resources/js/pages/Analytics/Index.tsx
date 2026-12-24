import { useState } from 'react';

import { COD_HEATMAP_PROVINCES, UNIT_ECONOMICS_LEDGER } from '../../data/kawalcairStatic';
import { AppShell } from '../../layouts/AppShell';

function provinceCardBorder(tone: 'urgent' | 'warning' | 'healthy'): string {
    if (tone === 'urgent') {
        return 'optical-well rounded-lg p-4 flex flex-col gap-2 border-l-2 border-l-light-urgent dark:border-l-dark-urgent';
    }
    if (tone === 'warning') {
        return 'optical-well rounded-lg p-4 flex flex-col gap-2 border-l-2 border-l-light-warning dark:border-l-dark-warning';
    }
    return 'optical-well rounded-lg p-4 flex flex-col gap-2';
}

function provinceTagClass(tone: 'urgent' | 'warning' | 'healthy'): string {
    if (tone === 'urgent') {
        return 'tag-urgent px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-urgent-soft dark:text-dark-urgent tabular-nums';
    }
    if (tone === 'warning') {
        return 'tag-warning px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-warning-soft dark:text-dark-warning tabular-nums';
    }
    return 'tag-healthy px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft dark:text-dark-healthy tabular-nums';
}

export default function AnalyticsIndex() {
    const [promo, setPromo] = useState(5);
    const [admin, setAdmin] = useState(8.5);
    const [ongkir, setOngkir] = useState(5000);
    const [hasAdjusted, setHasAdjusted] = useState(false);

    const price = 149_000;
    const hpp = 96_000;
    const net = Math.round(price * (1 - promo / 100 - admin / 100) - hpp - ongkir);
    const pct = ((net / price) * 100).toFixed(1).replace('.', ',');
    const netText = hasAdjusted
        ? `${net < 0 ? `-Rp ${Math.abs(net).toLocaleString('id-ID')}` : `Rp ${net.toLocaleString('id-ID')}`} / pcs`
        : 'Rp 24.800 / pcs';
    const pctText = hasAdjusted ? `${pct}%` : '16,6%';

    return (
        <AppShell activeNav="analytics" breadcrumb="Margin & COD Lab">
            {/* Editorial Title */}
            <div>
                <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary dark:text-dark-primary leading-tight">
                    Laboratorium{' '}
                    <em className="italic text-light-secondary dark:text-dark-secondary">Margin &amp; COD</em>
                </h1>
                <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                    Simulasi sensitivitas promo, pemetaan zona merah retur COD, dan deteksi kenaikan tarif kanal.
                </p>
            </div>

            {/* 5/12 What-If Simulator + 7/12 COD Zona Merah Heatmap */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-stretch">
                <div className="lg:col-span-5 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="border-b border-light-primary/10 dark:border-dark-primary/15 pb-3">
                        <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                            Simulator What-If Margin
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            Uji dampak diskon dan biaya kanal pada SKU Kamis-Batik-M (Harga Rp 149.000).
                        </p>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <div className="flex justify-between font-mono text-mono-sm">
                                <label
                                    htmlFor="sim-promo"
                                    className="text-light-on-surface-muted dark:text-dark-on-surface-muted"
                                >
                                    Diskon Promo
                                </label>
                                <span
                                    id="val-promo"
                                    className="font-semibold text-light-primary dark:text-dark-primary tabular-nums"
                                >
                                    {promo}%
                                </span>
                            </div>
                            <input
                                id="sim-promo"
                                type="range"
                                min={0}
                                max={25}
                                value={promo}
                                onChange={(event) => {
                                    setPromo(Number(event.target.value));
                                    setHasAdjusted(true);
                                }}
                                className="w-full accent-light-primary"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <div className="flex justify-between font-mono text-mono-sm">
                                <label
                                    htmlFor="sim-admin"
                                    className="text-light-on-surface-muted dark:text-dark-on-surface-muted"
                                >
                                    Biaya Admin Kanal
                                </label>
                                <span
                                    id="val-admin"
                                    className="font-semibold text-light-primary dark:text-dark-primary tabular-nums"
                                >
                                    {String(admin).replace('.', ',')}%
                                </span>
                            </div>
                            <input
                                id="sim-admin"
                                type="range"
                                min={4}
                                max={15}
                                step={0.5}
                                value={admin}
                                onChange={(event) => {
                                    setAdmin(Number(event.target.value));
                                    setHasAdjusted(true);
                                }}
                                className="w-full accent-light-primary"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <div className="flex justify-between font-mono text-mono-sm">
                                <label
                                    htmlFor="sim-ongkir"
                                    className="text-light-on-surface-muted dark:text-dark-on-surface-muted"
                                >
                                    Subsidi Ongkir Toko
                                </label>
                                <span
                                    id="val-ongkir"
                                    className="font-semibold text-light-primary dark:text-dark-primary tabular-nums"
                                >
                                    Rp {ongkir.toLocaleString('id-ID')}
                                </span>
                            </div>
                            <input
                                id="sim-ongkir"
                                type="range"
                                min={0}
                                max={15000}
                                step={1000}
                                value={ongkir}
                                onChange={(event) => {
                                    setOngkir(Number(event.target.value));
                                    setHasAdjusted(true);
                                }}
                                className="w-full accent-light-primary"
                            />
                        </div>
                    </div>

                    {/* Deep Navy Readout */}
                    <div className="optical-glass-navy rounded-lg p-5 text-brand-beige flex items-center justify-between gap-4">
                        <div>
                            <p className="font-label text-label-sm uppercase tracking-wider text-brand-sky">
                                Estimasi Margin Bersih
                            </p>
                            <p
                                id="sim-net"
                                className="font-mono text-mono-lg font-bold text-brand-white tabular-nums mt-1"
                            >
                                {netText}
                            </p>
                        </div>
                        <span id="sim-pct" className="font-mono text-mono-md font-semibold text-brand-sky tabular-nums">
                            {pctText}
                        </span>
                    </div>
                </div>

                {/* Right 7/12: COD Zona Merah Heatmap */}
                <div className="lg:col-span-7 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-3">
                        <div>
                            <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                Peta Panas Retur COD (Zona Merah)
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                Rasio gagal kirim (RTS) per koridor provinsi dalam 30 hari terakhir.
                            </p>
                        </div>
                        <span className="font-mono text-mono-sm text-light-on-urgent-soft dark:text-dark-urgent tabular-nums">
                            2 Zona Merah
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {COD_HEATMAP_PROVINCES.map((item) => (
                            <div key={item.province} className={provinceCardBorder(item.tone)}>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-title text-title-md font-semibold text-light-primary dark:text-dark-primary">
                                        {item.province}
                                    </span>
                                    <span className={provinceTagClass(item.tone)}>{item.rate}</span>
                                </div>
                                <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                    {item.note}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bottom Unit Economics Ledger */}
            <section className="optical-glass rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-3">
                    <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                        Buku Besar Ekonomi Unit per SKU
                    </h2>
                    <span className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        4 SKU Utama
                    </span>
                </div>

                <div
                    tabIndex={0}
                    role="region"
                    aria-label="Tabel buku besar ekonomi unit per SKU"
                    className="overflow-x-auto"
                >
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-light-primary/10 dark:border-dark-primary/15 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                <th className="py-2.5 pr-4">SKU</th>
                                <th className="py-2.5 pr-4 text-right">HPP</th>
                                <th className="py-2.5 pr-4 text-right">Fee Kanal</th>
                                <th className="py-2.5 pr-4 text-right">Cadangan RTS COD</th>
                                <th className="py-2.5 text-right">Margin Bersih</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm tabular-nums">
                            {UNIT_ECONOMICS_LEDGER.map((row) => (
                                <tr key={row.sku}>
                                    <td className="py-3 pr-4 font-title font-semibold text-light-primary dark:text-dark-primary">
                                        {row.sku}
                                    </td>
                                    <td className="py-3 pr-4 text-right">{row.hpp}</td>
                                    <td className="py-3 pr-4 text-right">{row.channelFee}</td>
                                    <td className="py-3 pr-4 text-right">{row.codReserve}</td>
                                    <td
                                        className={
                                            row.positive
                                                ? 'py-3 text-right text-light-on-healthy-soft dark:text-dark-healthy font-semibold'
                                                : 'py-3 text-right text-light-on-urgent-soft dark:text-dark-urgent font-semibold'
                                        }
                                    >
                                        {row.netMargin}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Single-Line Tariff Drift Notice */}
            <footer className="optical-glass rounded-lg px-5 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-mono-sm">
                <span className="text-light-on-warning-soft dark:text-dark-warning font-semibold">
                    Perubahan Tarif Terdeteksi: Biaya layanan Shopee Kategori Fesyen naik +1,5% efektif 15 Des 2026
                </span>
                <span className="text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    3 SKU Terdampak · Tersambung ke Gerbang B
                </span>
            </footer>
        </AppShell>
    );
}
