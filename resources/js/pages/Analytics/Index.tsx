import { useState } from 'react';

import { AppShell } from '../../layouts/AppShell';

interface SkuProp {
    sku_id: number;
    sku_code: string;
    sku_name: string;
    current_price_idr: number;
    hpp_per_unit_idr: number;
    channel_fee_per_unit_idr: number;
    cod_reserve_per_unit_idr: number;
    net_profit_per_unit_idr: number;
    net_margin_pct: number;
    classification: string;
}

interface CodRegionProp {
    province: string;
    total_cod_orders: number;
    returned_orders: number;
    rts_rate_pct: number;
    loss_idr: number;
    tone: 'urgent' | 'warning' | 'healthy';
    recommendation: string;
}

interface TariffAlertProp {
    platform: string;
    diff_bps: number;
    affected_skus: number;
    message: string;
}

interface AnalyticsProps {
    skus: SkuProp[];
    codHeatmap: CodRegionProp[];
    tariffAlerts: TariffAlertProp[];
    isTaxExempt: boolean;
}

function formatRp(val: number): string {
    const neg = val < 0;
    const formatted = Math.abs(Math.round(val)).toLocaleString('id-ID');
    return neg ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

function provinceCardBorder(tone: 'urgent' | 'warning' | 'healthy'): string {
    if (tone === 'urgent') {
        return 'rounded-[18px] p-4 flex flex-col gap-2 bg-light-urgent-soft/55 border border-light-urgent/25';
    }
    if (tone === 'warning') {
        return 'rounded-[18px] p-4 flex flex-col gap-2 bg-light-warning-soft/55 border border-light-warning/25';
    }
    return 'rounded-[18px] p-4 flex flex-col gap-2 bg-brand-sand-soft border border-light-outline';
}

function provinceTagClass(tone: 'urgent' | 'warning' | 'healthy'): string {
    if (tone === 'urgent') {
        return 'tag-urgent px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-urgent-soft tabular-nums';
    }
    if (tone === 'warning') {
        return 'tag-warning px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-warning-soft tabular-nums';
    }
    return 'tag-healthy px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft tabular-nums';
}

export default function AnalyticsIndex({ skus, codHeatmap, tariffAlerts, isTaxExempt }: AnalyticsProps) {
    const [selectedSkuCode, setSelectedSkuCode] = useState(skus[0]?.sku_code ?? '');
    const [promo, setPromo] = useState(5);
    const [admin, setAdmin] = useState(8.5);
    const [affiliate, setAffiliate] = useState(6);
    const [ongkir, setOngkir] = useState(5000);

    const activeSku = skus.find((s) => s.sku_code === selectedSkuCode) ?? skus[0];
    const price = activeSku?.current_price_idr ?? 149_000;
    const hpp = activeSku?.hpp_per_unit_idr ?? 96_000;
    const pph22Pct = isTaxExempt ? 0 : 0.5;
    const totalFeePct = promo + admin + affiliate + pph22Pct;
    const net = Math.round(price * (1 - totalFeePct / 100) - hpp - ongkir);
    const pct = price > 0 ? ((net / price) * 100).toFixed(1).replace('.', ',') : '0,0';
    const breakEven = Math.round((hpp + ongkir) / Math.max(0.15, 1 - totalFeePct / 100));
    const urgentZones = codHeatmap.filter((c) => c.tone === 'urgent').length;

    return (
        <AppShell activeNav="analytics" breadcrumb="Margin & COD Lab">
            <div>
                <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary leading-tight">
                    Laboratorium <span className="text-light-secondary">Margin &amp; COD</span>
                </h1>
                <p className="font-body text-body-md text-light-on-surface-muted mt-1">
                    Simulasi sensitivitas promo + PPh 22 PMK 37/2025, peta zona merah retur COD, dan pemantau tarif.
                </p>
            </div>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-stretch">
                <div className="lg:col-span-5 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="border-b border-light-primary/10 pb-3 flex flex-col gap-2">
                        <h2 className="font-title text-headline-md font-semibold text-light-primary">
                            Simulator What-If Margin (T2)
                        </h2>
                        <select
                            aria-label="Pilih SKU simulasi"
                            value={selectedSkuCode}
                            onChange={(e) => setSelectedSkuCode(e.target.value)}
                            className="optical-well rounded-md px-3 py-1.5 font-label text-label-sm"
                        >
                            {skus.map((sku) => (
                                <option key={sku.sku_code} value={sku.sku_code}>
                                    {sku.sku_code} · {formatRp(sku.current_price_idr)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-3.5">
                        <div className="flex flex-col gap-1">
                            <div className="flex justify-between font-mono text-mono-sm">
                                <label htmlFor="sim-promo">Diskon Promo Toko</label>
                                <span className="font-semibold tabular-nums">{promo}%</span>
                            </div>
                            <input
                                id="sim-promo"
                                type="range"
                                min={0}
                                max={25}
                                value={promo}
                                onChange={(e) => setPromo(Number(e.target.value))}
                                className="w-full accent-[#7C3AED]"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <div className="flex justify-between font-mono text-mono-sm">
                                <label htmlFor="sim-admin">Biaya Admin + Layanan</label>
                                <span className="font-semibold tabular-nums">{String(admin).replace('.', ',')}%</span>
                            </div>
                            <input
                                id="sim-admin"
                                type="range"
                                min={4}
                                max={15}
                                step={0.5}
                                value={admin}
                                onChange={(e) => setAdmin(Number(e.target.value))}
                                className="w-full accent-[#7C3AED]"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <div className="flex justify-between font-mono text-mono-sm">
                                <label htmlFor="sim-affiliate">Komisi Afiliasi</label>
                                <span className="font-semibold tabular-nums">{affiliate}%</span>
                            </div>
                            <input
                                id="sim-affiliate"
                                type="range"
                                min={0}
                                max={20}
                                value={affiliate}
                                onChange={(e) => setAffiliate(Number(e.target.value))}
                                className="w-full accent-[#7C3AED]"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <div className="flex justify-between font-mono text-mono-sm">
                                <label htmlFor="sim-ongkir">Subsidi Ongkir Toko</label>
                                <span className="font-semibold tabular-nums">{formatRp(ongkir)}</span>
                            </div>
                            <input
                                id="sim-ongkir"
                                type="range"
                                min={0}
                                max={15000}
                                step={1000}
                                value={ongkir}
                                onChange={(e) => setOngkir(Number(e.target.value))}
                                className="w-full accent-[#7C3AED]"
                            />
                        </div>
                    </div>

                    <div className="rounded-[20px] bg-brand-forest p-5 text-brand-alabaster border border-brand-sand/15 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="font-label text-label-sm uppercase tracking-wider text-brand-purple-soft">
                                    Estimasi Margin Bersih (PPh 22: {pph22Pct}%)
                                </p>
                                <p className="font-mono text-mono-lg font-bold text-brand-white tabular-nums mt-0.5">
                                    {formatRp(net)} / pcs
                                </p>
                            </div>
                            <span
                                className={
                                    net < 0
                                        ? 'font-mono text-mono-md font-bold text-dark-urgent tabular-nums'
                                        : 'font-mono text-mono-md font-bold text-brand-purple-soft tabular-nums'
                                }
                            >
                                {pct}%
                            </span>
                        </div>
                        <p className="font-mono text-[11px] text-brand-sand/85 border-t border-brand-sand/15 pt-2">
                            Harga Impas (Break-Even): {formatRp(breakEven)}
                        </p>
                    </div>
                </div>

                {/* COD Heatmap */}
                <div className="lg:col-span-7 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between border-b border-light-primary/10 pb-3">
                        <div>
                            <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                Peta Panas Retur COD (T1 · Zona Merah)
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-muted">
                                Dihitung langsung dari seluruh transaksi COD pada basis data MySQL.
                            </p>
                        </div>
                        <span className="font-mono text-mono-sm text-light-on-urgent-soft tabular-nums">
                            {urgentZones} Zona Merah
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {codHeatmap.map((item) => (
                            <div key={item.province} className={provinceCardBorder(item.tone)}>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-title text-title-md font-semibold text-light-primary">
                                        {item.province}
                                    </span>
                                    <span className={provinceTagClass(item.tone)}>
                                        {item.rts_rate_pct.toFixed(1).replace('.', ',')}%
                                    </span>
                                </div>
                                <p className="font-mono text-[11px] text-light-secondary">
                                    {item.returned_orders}/{item.total_cod_orders} retur · {formatRp(item.loss_idr)}
                                </p>
                                <p className="font-body text-body-sm text-light-on-surface-muted">
                                    {item.recommendation}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Unit Economics Ledger */}
            <section className="optical-glass rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-light-primary/10 pb-3">
                    <h2 className="font-title text-headline-md font-semibold text-light-primary">
                        Buku Besar Ekonomi Unit per SKU
                    </h2>
                    <span className="font-mono text-mono-sm text-light-on-surface-muted">
                        {skus.length} SKU Terdata
                    </span>
                </div>

                <div tabIndex={0} role="region" aria-label="Tabel buku besar ekonomi unit" className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-light-primary/10 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted">
                                <th className="py-2.5 pr-4">SKU</th>
                                <th className="py-2.5 pr-4 text-right">Harga Jual</th>
                                <th className="py-2.5 pr-4 text-right">HPP + Kemas</th>
                                <th className="py-2.5 pr-4 text-right">Fee Kanal</th>
                                <th className="py-2.5 pr-4 text-right">Cadangan RTS COD</th>
                                <th className="py-2.5 text-right">Margin Bersih</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-light-primary/10 font-mono text-mono-sm tabular-nums">
                            {skus.map((row) => {
                                const positive = row.net_margin_pct >= 0;
                                return (
                                    <tr key={row.sku_code}>
                                        <td className="py-3 pr-4 font-title font-semibold text-light-primary">
                                            {row.sku_code}
                                        </td>
                                        <td className="py-3 pr-4 text-right">{formatRp(row.current_price_idr)}</td>
                                        <td className="py-3 pr-4 text-right">{formatRp(row.hpp_per_unit_idr)}</td>
                                        <td className="py-3 pr-4 text-right">
                                            {formatRp(row.channel_fee_per_unit_idr)}
                                        </td>
                                        <td className="py-3 pr-4 text-right">
                                            {formatRp(row.cod_reserve_per_unit_idr)}
                                        </td>
                                        <td
                                            className={
                                                positive
                                                    ? 'py-3 text-right text-light-on-healthy-soft font-semibold'
                                                    : 'py-3 text-right text-light-on-urgent-soft font-semibold'
                                            }
                                        >
                                            {formatRp(row.net_profit_per_unit_idr)} (
                                            {row.net_margin_pct.toFixed(1).replace('.', ',')}%)
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Live T6 Tariff Drift Footer */}
            {tariffAlerts.map((alert) => (
                <footer
                    key={alert.platform}
                    className="optical-glass rounded-lg px-5 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-mono-sm"
                >
                    <span className="text-light-on-warning-soft font-semibold">{alert.message}</span>
                    <span className="text-light-on-surface-muted">
                        {alert.affected_skus} SKU Terdampak · Tersambung ke Gerbang B
                    </span>
                </footer>
            ))}
        </AppShell>
    );
}
