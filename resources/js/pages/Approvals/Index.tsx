import { useState } from 'react';

import { APPROVAL_GATE_A_ITEMS, APPROVAL_GATE_B_ITEMS, APPROVAL_GATE_C_ITEMS } from '../../data/kawalcairStatic';
import { useRbacRole } from '../../hooks/useRbacRole';
import { AppShell } from '../../layouts/AppShell';

type GateKey = 'A' | 'B' | 'C';
type GateDecision = 'pending' | 'approved' | 'rejected';

const GATE_TABS: { key: GateKey; label: string; sla: string }[] = [
    { key: 'A', label: 'Gerbang A · Sengketa Fee (Rp 684.000)', sla: '02j 14m' },
    { key: 'B', label: 'Gerbang B · Koreksi Harga 3 SKU', sla: '04j 40m' },
    { key: 'C', label: 'Gerbang C · Kunci Pajak PMK 37/2025', sla: '11j 05m' },
];

export default function ApprovalsIndex() {
    const { role } = useRbacRole();
    const [activeGate, setActiveGate] = useState<GateKey>('B');
    const [replanNote, setReplanNote] = useState('Naikkan harga maksimal 8% saja agar tetap kompetitif di Shopee.');
    const [replanRequested, setReplanRequested] = useState(false);
    const [decisions, setDecisions] = useState<Record<GateKey, GateDecision>>({
        A: 'pending',
        B: 'pending',
        C: 'pending',
    });

    const pendingCount = Object.values(decisions).filter((status) => status === 'pending').length;
    const activeTabMeta = GATE_TABS.find((tab) => tab.key === activeGate) ?? GATE_TABS[1];
    const currentDecision = decisions[activeGate];

    const setDecision = (status: GateDecision) => {
        setDecisions((prev) => ({ ...prev, [activeGate]: status }));
    };

    return (
        <AppShell activeNav="approvals" breadcrumb="Approval Inbox" pendingCount={pendingCount}>
            {/* Editorial Title & 3 Hairline Gate Tabs */}
            <div className="flex flex-col gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary dark:text-dark-primary leading-tight">
                        Antrean <em className="italic text-light-secondary dark:text-dark-secondary">Otorisasi</em>{' '}
                        Manusia
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                        {pendingCount} gerbang keputusan kritis menunggu persetujuan Owner sebelum perubahan diterapkan
                        ke toko.
                    </p>
                </div>

                <div
                    className="flex flex-wrap items-center gap-6 border-b border-light-primary/10 dark:border-dark-primary/15"
                    role="tablist"
                    aria-label="Pilih Gerbang HITL"
                >
                    {GATE_TABS.map((tab) => {
                        const isActive = tab.key === activeGate;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveGate(tab.key)}
                                className={
                                    isActive
                                        ? 'pb-3 border-b-2 border-light-primary dark:border-dark-primary font-label text-label-lg font-semibold text-light-primary dark:text-dark-primary'
                                        : 'pb-3 border-b-2 border-transparent font-label text-label-lg text-light-on-surface-muted dark:text-dark-on-surface-muted'
                                }
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {activeGate === 'B' && (
                <section className="optical-glass rounded-xl p-5 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-primary/10 dark:border-dark-primary/15 pb-3.5">
                        <div>
                            <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                Perbandingan Harga &amp; Margin Bersih (Gerbang B)
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                Kenaikan biaya admin 1,5% + promo gratis ongkir membuat 3 SKU mengalami margin negatif.
                            </p>
                        </div>
                        <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                            Potensi Pulih: +Rp 1.420.000/bln
                        </span>
                    </div>

                    <div
                        tabIndex={0}
                        role="region"
                        aria-label="Tabel perbandingan harga dan margin bersih Gerbang B"
                        className="overflow-x-auto"
                    >
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-light-primary/10 dark:border-dark-primary/15 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                    <th className="py-2.5 pr-4">SKU Produk</th>
                                    <th className="py-2.5 pr-4 text-right">HPP + Biaya Kanal</th>
                                    <th className="py-2.5 pr-4 text-right">Harga Saat Ini</th>
                                    <th className="py-2.5 pr-4 text-right">Rekomendasi Agen</th>
                                    <th className="py-2.5 pr-4 text-right">Margin Sebelum</th>
                                    <th className="py-2.5 text-right">Margin Sesudah</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm tabular-nums">
                                {APPROVAL_GATE_B_ITEMS.map((item) => (
                                    <tr key={item.sku}>
                                        <td className="py-3.5 pr-4 font-title font-semibold text-light-primary dark:text-dark-primary">
                                            {item.sku}
                                        </td>
                                        <td className="py-3.5 pr-4 text-right text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                            {item.cost}
                                        </td>
                                        <td className="py-3.5 pr-4 text-right text-light-on-surface dark:text-dark-on-surface">
                                            {item.currentPrice}
                                        </td>
                                        <td className="py-3.5 pr-4 text-right font-semibold text-light-primary dark:text-dark-primary">
                                            {item.recommendedPrice}
                                        </td>
                                        <td className="py-3.5 pr-4 text-right">
                                            <span className="tag-urgent px-2 py-0.5 rounded-full text-light-on-urgent-soft dark:text-dark-urgent">
                                                {item.marginBefore}
                                            </span>
                                        </td>
                                        <td className="py-3.5 text-right">
                                            <span className="tag-healthy px-2 py-0.5 rounded-full text-light-on-healthy-soft dark:text-dark-healthy">
                                                {item.marginAfter}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {activeGate === 'A' && (
                <section className="optical-glass rounded-xl p-5 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-primary/10 dark:border-dark-primary/15 pb-3.5">
                        <div>
                            <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                Paket Sengketa Fee &amp; Selisih Ongkir (Gerbang A)
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                14 order dengan selisih potongan kanal &amp; berat kurir siap diajukan banding dengan
                                bukti SHA-256.
                            </p>
                        </div>
                        <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                            Total Klaim: Rp 684.000
                        </span>
                    </div>

                    <div
                        tabIndex={0}
                        role="region"
                        aria-label="Tabel sengketa fee Gerbang A"
                        className="overflow-x-auto"
                    >
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-light-primary/10 dark:border-dark-primary/15 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                    <th className="py-2.5 pr-4">Order</th>
                                    <th className="py-2.5 pr-4">Kanal</th>
                                    <th className="py-2.5 pr-4">Temuan Selisih</th>
                                    <th className="py-2.5 pr-4">Bukti SHA-256</th>
                                    <th className="py-2.5 pr-4 text-right">Nilai Klaim</th>
                                    <th className="py-2.5 text-right">Sisa SLA</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm tabular-nums">
                                {APPROVAL_GATE_A_ITEMS.map((item) => (
                                    <tr key={item.orderId}>
                                        <td className="py-3.5 pr-4 font-semibold text-light-primary dark:text-dark-primary">
                                            {item.orderId}
                                        </td>
                                        <td className="py-3.5 pr-4">{item.channel}</td>
                                        <td className="py-3.5 pr-4 font-body">{item.issue}</td>
                                        <td className="py-3.5 pr-4 text-light-secondary dark:text-dark-secondary">
                                            {item.evidence}
                                        </td>
                                        <td className="py-3.5 pr-4 text-right font-semibold text-light-primary dark:text-dark-primary">
                                            {item.claimAmount}
                                        </td>
                                        <td className="py-3.5 text-right">
                                            <span className="tag-urgent px-2 py-0.5 rounded-full text-light-on-urgent-soft dark:text-dark-urgent">
                                                {item.sla}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {activeGate === 'C' && (
                <section className="optical-glass rounded-xl p-5 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-primary/10 dark:border-dark-primary/15 pb-3.5">
                        <div>
                            <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                Verifikasi Kuota &amp; Lampiran PMK 37/2025 (Gerbang C)
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                Pastikan Surat Pernyataan omzet di bawah Rp 500 Jt terkunci sebelum periode Desember
                                ditutup.
                            </p>
                        </div>
                        <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                            Utilisasi: 89,2%
                        </span>
                    </div>

                    <div
                        tabIndex={0}
                        role="region"
                        aria-label="Tabel kepatuhan PMK 37/2025 Gerbang C"
                        className="overflow-x-auto"
                    >
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-light-primary/10 dark:border-dark-primary/15 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                    <th className="py-2.5 pr-4">Parameter Pajak</th>
                                    <th className="py-2.5 pr-4 text-right">Nilai Tercatat</th>
                                    <th className="py-2.5 pr-4 text-right">Batas / Syarat</th>
                                    <th className="py-2.5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm tabular-nums">
                                {APPROVAL_GATE_C_ITEMS.map((item) => (
                                    <tr key={item.metric}>
                                        <td className="py-3.5 pr-4 font-title font-semibold text-light-primary dark:text-dark-primary">
                                            {item.metric}
                                        </td>
                                        <td className="py-3.5 pr-4 text-right">{item.current}</td>
                                        <td className="py-3.5 pr-4 text-right text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                            {item.limit}
                                        </td>
                                        <td className="py-3.5 text-right">
                                            <span className="tag-healthy px-2 py-0.5 rounded-full text-light-on-healthy-soft dark:text-dark-healthy">
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {/* Sky-Blue Re-planning Drawer */}
            <section className="optical-glass rounded-xl p-4 border-l-4 border-l-light-secondary dark:border-l-dark-secondary flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                    <label
                        htmlFor="replan-note"
                        className="font-title text-title-md font-semibold text-light-primary dark:text-dark-primary"
                    >
                        Instruksi Koreksi / Re-plan Agen
                    </label>
                    <span className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        Opsional
                    </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        type="text"
                        id="replan-note"
                        value={replanNote}
                        onChange={(event) => {
                            setReplanNote(event.target.value);
                            setReplanRequested(false);
                        }}
                        className="optical-well flex-1 rounded-lg px-3.5 py-2 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-1 focus:ring-light-secondary"
                    />
                    <button
                        type="button"
                        id="replan-btn"
                        onClick={() => setReplanRequested(true)}
                        className="optical-well px-4 py-2 rounded-lg font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary shrink-0"
                    >
                        {replanRequested ? 'Re-plan Dijadwalkan' : 'Minta Agen Hitung Ulang'}
                    </button>
                </div>
            </section>

            {/* Sticky Governance Bar */}
            <footer className="optical-glass rounded-xl px-5 py-3 sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 font-mono text-mono-sm">
                    <span className="text-light-on-urgent-soft dark:text-dark-urgent font-semibold tabular-nums">
                        Sisa SLA: {activeTabMeta.sla}
                    </span>
                    <span className="text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        Otoritas: {role}
                    </span>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setDecision('rejected')}
                        className="tag-urgent px-4 py-2 rounded-lg font-label text-label-sm font-semibold text-light-on-urgent-soft dark:text-dark-urgent"
                    >
                        {currentDecision === 'rejected' ? 'Ditolak' : 'Tolak'}
                    </button>
                    <button
                        type="button"
                        id="approve-btn"
                        onClick={() => setDecision('approved')}
                        className="btn-arch-primary px-5 py-2 rounded-lg font-label text-label-lg font-medium"
                    >
                        {currentDecision === 'approved' ? 'Disetujui & Dicatat di Audit' : 'Setujui & Eksekusi'}
                    </button>
                </div>
            </footer>
        </AppShell>
    );
}
