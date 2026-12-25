import { router } from '@inertiajs/react';
import { useState } from 'react';

import { AppShell } from '../../layouts/AppShell';

type GateCode = 'GATE_A' | 'GATE_B' | 'GATE_C';

interface DisputeItemProp {
    row_id: number;
    order_code: string;
    platform: string;
    issue: string;
    claim_amount_idr: number;
    sla_hours_left: number;
    urgent: boolean;
    evidence_label: string;
    evidence_hash?: string | null;
    included: boolean;
}

interface SkuGateItemProp {
    sku_code: string;
    sku_name: string;
    current_price_idr: number;
    recommended_price_idr: number;
    hpp_per_unit_idr: number;
    channel_fee_per_unit_idr: number;
    net_margin_pct: number;
    projected_margin_after_pct: number;
    pause_cod_regions: string[];
}

interface TaxGateItemProp {
    order_code: string;
    platform: string;
    reported_dpp_idr: number;
    valid_dpp_idr: number;
    pph22_reported_idr: number;
    pph22_expected_idr: number;
    diff_idr: number;
    issue_note: string;
}

interface GateProp {
    id: number;
    gate_code: GateCode;
    title: string;
    status: string;
    impact_idr: number;
    sla_text: string;
    proposed: Record<string, unknown>;
    decision_note?: string | null;
    approver_name?: string | null;
    decided_at?: string | null;
    can_decide: boolean;
    permission_message?: string | null;
}

interface PackProp {
    id: number;
    approval_gate_id: number;
    pack_type: string;
    title: string;
    file_name: string;
    webhook_status: string;
    download_url: string;
}

interface ApprovalsProps {
    gates: GateProp[];
    packs: PackProp[];
    userRole: string;
}

function formatRp(val: number): string {
    const neg = val < 0;
    const formatted = Math.abs(Math.round(val)).toLocaleString('id-ID');
    return neg ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export default function ApprovalsIndex({ gates, packs }: ApprovalsProps) {
    const [activeCode, setActiveCode] = useState<GateCode>('GATE_A');
    const [replanNote, setReplanNote] = useState('Naikkan harga maksimal 8% saja agar tetap kompetitif di Shopee.');
    const [submitting, setSubmitting] = useState(false);
    const [editedPrices, setEditedPrices] = useState<Record<string, number>>({});
    const [excludedOrders, setExcludedOrders] = useState<Record<string, boolean>>({});

    const pendingCount = gates.filter((g) => g.status === 'pending').length;
    const activeGate = gates.find((g) => g.gate_code === activeCode) ?? gates[0] ?? null;

    const gatePacks = activeGate ? packs.filter((p) => p.approval_gate_id === activeGate.id) : [];

    const submitDecision = (action: 'approve' | 'reject') => {
        if (!activeGate) {
            return;
        }
        setSubmitting(true);

        let editedJson: string | undefined;
        if (action === 'approve' && activeGate.gate_code === 'GATE_B') {
            const rawItems = (activeGate.proposed.items as SkuGateItemProp[] | undefined) ?? [];
            const updatedItems = rawItems.map((item) => ({
                ...item,
                recommended_price_idr: editedPrices[item.sku_code] ?? item.recommended_price_idr,
            }));
            editedJson = JSON.stringify({ ...activeGate.proposed, items: updatedItems });
        } else if (action === 'approve' && activeGate.gate_code === 'GATE_A') {
            const rawItems = (activeGate.proposed.items as DisputeItemProp[] | undefined) ?? [];
            const updatedItems = rawItems.map((item) => ({
                ...item,
                included: !excludedOrders[item.order_code],
            }));
            editedJson = JSON.stringify({ ...activeGate.proposed, items: updatedItems });
        }

        router.post(
            `/approvals/${activeGate.id}/decide`,
            {
                action,
                edited_json: editedJson,
                decision_note: action === 'reject' ? replanNote : undefined,
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const gateAItems =
        activeGate?.gate_code === 'GATE_A' ? ((activeGate.proposed.items as DisputeItemProp[] | undefined) ?? []) : [];
    const gateBItems =
        activeGate?.gate_code === 'GATE_B' ? ((activeGate.proposed.items as SkuGateItemProp[] | undefined) ?? []) : [];
    const gateCItems =
        activeGate?.gate_code === 'GATE_C' ? ((activeGate.proposed.items as TaxGateItemProp[] | undefined) ?? []) : [];

    const replanSummary =
        typeof activeGate?.proposed.replan_summary === 'string' ? activeGate.proposed.replan_summary : null;

    return (
        <AppShell activeNav="approvals" breadcrumb="Approval Inbox" pendingCount={pendingCount}>
            <div className="flex flex-col gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary leading-tight">
                        Antrean <span className="text-light-secondary">Otorisasi</span> Manusia
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-muted mt-1">
                        {pendingCount} gerbang keputusan kritis menunggu persetujuan Owner sebelum perubahan diterapkan
                        ke basis data &amp; webhook.
                    </p>
                </div>

                {gates.length > 0 && (
                    <div
                        className="flex items-center gap-5 overflow-x-auto border-b border-light-outline"
                        role="tablist"
                        aria-label="Pilih Gerbang HITL"
                    >
                        {gates.map((gate) => {
                            const isActive = gate.gate_code === (activeGate?.gate_code ?? activeCode);
                            return (
                                <button
                                    key={gate.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setActiveCode(gate.gate_code)}
                                    className={
                                        isActive
                                            ? 'pb-3 border-b-[3px] border-brand-purple-deep font-label text-label-sm sm:text-label-lg font-semibold text-light-primary inline-flex items-center gap-2 whitespace-nowrap shrink-0 -mb-px'
                                            : 'pb-3 border-b-[3px] border-transparent font-label text-label-sm sm:text-label-lg text-light-on-surface-muted inline-flex items-center gap-2 whitespace-nowrap shrink-0 -mb-px'
                                    }
                                >
                                    <span>{gate.title}</span>
                                    <span
                                        className={
                                            gate.status === 'approved'
                                                ? 'tag-healthy px-2 py-0.5 rounded-full font-mono text-[10px] text-light-on-healthy-soft'
                                                : 'tag-warning px-2 py-0.5 rounded-full font-mono text-[10px] text-light-on-warning-soft'
                                        }
                                    >
                                        {gate.status === 'approved' ? 'DISETUJUI' : 'MENUNGGU'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {!activeGate ? (
                <section className="optical-glass rounded-xl p-8 text-center flex flex-col items-center gap-3">
                    <p className="font-title text-headline-md font-semibold text-light-primary">
                        Belum ada antrean Gerbang HITL
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-muted">
                        Jalankan audit di Agent Command Center untuk membuat 3 gerbang otorisasi.
                    </p>
                </section>
            ) : (
                <>
                    {!activeGate.can_decide && activeGate.permission_message && (
                        <div className="tag-urgent rounded-xl px-4 py-3 font-body text-body-sm text-light-on-urgent-soft">
                            <strong>Pembatasan RBAC Backend:</strong> {activeGate.permission_message}
                        </div>
                    )}

                    {replanSummary && (
                        <div className="tag-warning rounded-xl px-4 py-3 font-body text-body-sm text-light-on-warning-soft">
                            <strong>Hasil Adaptive Re-Plan:</strong> {replanSummary}
                        </div>
                    )}

                    {/* Gate A Table */}
                    {activeGate.gate_code === 'GATE_A' && (
                        <section className="credix-card rounded-[24px] p-6 flex flex-col gap-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-primary/10 pb-3">
                                <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                    Daftar Sengketa Payout &amp; Retur COD (Gerbang A)
                                </h2>
                                <span className="font-mono text-mono-sm text-light-on-urgent-soft">
                                    Total Klaim: {formatRp(activeGate.impact_idr)} · SLA {activeGate.sla_text}
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-light-primary/10 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted">
                                            <th className="py-2 pr-3">Pilih</th>
                                            <th className="py-2 pr-4">Order</th>
                                            <th className="py-2 pr-4">Kanal</th>
                                            <th className="py-2 pr-4">Temuan Forensik</th>
                                            <th className="py-2 pr-4">Bukti SHA-256</th>
                                            <th className="py-2 pr-4 text-right">Klaim</th>
                                            <th className="py-2 text-right">SLA</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-light-primary/10 font-mono text-mono-sm">
                                        {gateAItems.map((item) => {
                                            const checked = !excludedOrders[item.order_code];
                                            return (
                                                <tr key={item.order_code}>
                                                    <td className="py-3 pr-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            disabled={activeGate.status === 'approved'}
                                                            onChange={(e) =>
                                                                setExcludedOrders((prev) => ({
                                                                    ...prev,
                                                                    [item.order_code]: !e.target.checked,
                                                                }))
                                                            }
                                                        />
                                                    </td>
                                                    <td className="py-3 pr-4 font-semibold text-light-primary">
                                                        {item.order_code}
                                                    </td>
                                                    <td className="py-3 pr-4 uppercase">{item.platform}</td>
                                                    <td className="py-3 pr-4 font-body">{item.issue}</td>
                                                    <td className="py-3 pr-4 text-[11px]">{item.evidence_label}</td>
                                                    <td className="py-3 pr-4 text-right tabular-nums">
                                                        {formatRp(item.claim_amount_idr)}
                                                    </td>
                                                    <td className="py-3 text-right tabular-nums">
                                                        <span
                                                            className={
                                                                item.urgent
                                                                    ? 'tag-urgent px-2 py-0.5 rounded-full text-light-on-urgent-soft'
                                                                    : 'text-light-on-surface-muted'
                                                            }
                                                        >
                                                            {item.sla_hours_left}j
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}

                    {/* Gate B Table */}
                    {activeGate.gate_code === 'GATE_B' && (
                        <section className="credix-card rounded-[24px] p-6 flex flex-col gap-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-primary/10 pb-3">
                                <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                    Perbandingan Harga &amp; Margin Bersih (Gerbang B)
                                </h2>
                                <span className="font-mono text-mono-sm text-light-secondary">
                                    Potensi Pulih: {formatRp(activeGate.impact_idr)}/bln
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-light-primary/10 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted">
                                            <th className="py-2 pr-4">SKU Produk</th>
                                            <th className="py-2 pr-4 text-right">HPP + Kemas</th>
                                            <th className="py-2 pr-4 text-right">Harga Saat Ini</th>
                                            <th className="py-2 pr-4 text-right">Harga Usulan (Edit)</th>
                                            <th className="py-2 pr-4 text-right">Margin Awal</th>
                                            <th className="py-2 text-right">Margin Target</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-light-primary/10 font-mono text-mono-sm tabular-nums">
                                        {gateBItems.map((item) => (
                                            <tr key={item.sku_code}>
                                                <td className="py-3 pr-4 font-title font-semibold text-light-primary">
                                                    {item.sku_code}
                                                </td>
                                                <td className="py-3 pr-4 text-right">
                                                    {formatRp(item.hpp_per_unit_idr)}
                                                </td>
                                                <td className="py-3 pr-4 text-right">
                                                    {formatRp(item.current_price_idr)}
                                                </td>
                                                <td className="py-3 pr-4 text-right">
                                                    <input
                                                        type="number"
                                                        step={1000}
                                                        disabled={activeGate.status === 'approved'}
                                                        value={
                                                            editedPrices[item.sku_code] ?? item.recommended_price_idr
                                                        }
                                                        onChange={(e) =>
                                                            setEditedPrices((prev) => ({
                                                                ...prev,
                                                                [item.sku_code]: Number(e.target.value),
                                                            }))
                                                        }
                                                        className="optical-well w-28 rounded-md px-2 py-1 text-right font-mono text-mono-sm"
                                                    />
                                                </td>
                                                <td className="py-3 pr-4 text-right text-light-on-urgent-soft">
                                                    {item.net_margin_pct.toFixed(1).replace('.', ',')}%
                                                </td>
                                                <td className="py-3 text-right text-light-on-healthy-soft">
                                                    +{item.projected_margin_after_pct.toFixed(1).replace('.', ',')}%
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}

                    {/* Gate C Table */}
                    {activeGate.gate_code === 'GATE_C' && (
                        <section className="credix-card rounded-[24px] p-6 flex flex-col gap-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-primary/10 pb-3">
                                <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                    Rekonsiliasi Pajak PMK 37/2025 &amp; Coretax (Gerbang C)
                                </h2>
                                <span className="font-mono text-mono-sm text-light-on-warning-soft">
                                    Selisih Lebih Potong: {formatRp(activeGate.impact_idr)}
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-light-primary/10 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted">
                                            <th className="py-2 pr-4">Order</th>
                                            <th className="py-2 pr-4">Kanal</th>
                                            <th className="py-2 pr-4 text-right">DPP Platform</th>
                                            <th className="py-2 pr-4 text-right">DPP Valid</th>
                                            <th className="py-2 pr-4 text-right">PPh 22 Potong</th>
                                            <th className="py-2 text-right">Selisih</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-light-primary/10 font-mono text-mono-sm tabular-nums">
                                        {gateCItems.slice(0, 12).map((item) => (
                                            <tr key={item.order_code}>
                                                <td className="py-2.5 pr-4 font-semibold text-light-primary">
                                                    {item.order_code}
                                                </td>
                                                <td className="py-2.5 pr-4 uppercase">{item.platform}</td>
                                                <td className="py-2.5 pr-4 text-right">
                                                    {formatRp(item.reported_dpp_idr)}
                                                </td>
                                                <td className="py-2.5 pr-4 text-right">
                                                    {formatRp(item.valid_dpp_idr)}
                                                </td>
                                                <td className="py-2.5 pr-4 text-right">
                                                    {formatRp(item.pph22_reported_idr)}
                                                </td>
                                                <td className="py-2.5 text-right text-light-on-healthy-soft">
                                                    {formatRp(item.diff_idr)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}

                    {/* Action & Re-Plan Strip */}
                    <section className="credix-sand-card rounded-[24px] p-6 flex flex-col gap-4">
                        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-end justify-between">
                            <div className="flex-1 flex flex-col gap-1.5">
                                <label
                                    htmlFor="replan-note"
                                    className="font-label text-label-sm text-light-on-surface-muted"
                                >
                                    Catatan Arahan Ulang (Untuk Adaptive Re-Planning jika Ditolak)
                                </label>
                                <input
                                    id="replan-note"
                                    type="text"
                                    value={replanNote}
                                    onChange={(e) => setReplanNote(e.target.value)}
                                    disabled={activeGate.status === 'approved'}
                                    className="optical-well w-full rounded-lg px-3.5 py-2 font-body text-body-sm"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                <button
                                    type="button"
                                    disabled={!activeGate.can_decide || activeGate.status === 'approved' || submitting}
                                    onClick={() => submitDecision('reject')}
                                    className="tag-urgent px-5 h-[44px] rounded-full font-label text-label-sm font-semibold text-light-on-urgent-soft disabled:opacity-50"
                                >
                                    Tolak &amp; Re-Plan
                                </button>
                                <button
                                    type="button"
                                    disabled={!activeGate.can_decide || activeGate.status === 'approved' || submitting}
                                    onClick={() => submitDecision('approve')}
                                    className="credix-btn-purple px-6 h-[44px] text-label-sm"
                                >
                                    {activeGate.status === 'approved'
                                        ? 'Sudah Disetujui'
                                        : submitting
                                          ? 'Mengeksekusi...'
                                          : 'Setujui & Eksekusi Permanen'}
                                </button>
                            </div>
                        </div>

                        {gatePacks.length > 0 && (
                            <div className="pt-3 border-t border-light-primary/10 flex flex-wrap items-center gap-3">
                                <span className="font-label text-label-sm text-light-on-healthy-soft">
                                    Berkas Output Diterbitkan:
                                </span>
                                {gatePacks.map((pack) => (
                                    <a
                                        key={pack.id}
                                        href={pack.download_url}
                                        className="optical-well px-3 py-1.5 rounded-md font-mono text-mono-sm text-light-primary hover:opacity-85 inline-flex items-center gap-1.5"
                                    >
                                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                                            download
                                        </span>
                                        <span>{pack.file_name}</span>
                                    </a>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </AppShell>
    );
}
