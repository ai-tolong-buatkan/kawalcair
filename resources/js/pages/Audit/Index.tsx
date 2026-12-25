import { router } from '@inertiajs/react';
import { useState } from 'react';

import { AppShell } from '../../layouts/AppShell';

type FilterCategory = 'all' | 'hitl' | 'claim' | 'tax' | 'pricing' | 'ingest';

interface PackProp {
    id: number;
    category: string;
    title: string;
    fileName: string;
    description: string;
    status: string;
    fullHash: string;
    downloadUrl: string;
    primaryAction: boolean;
}

interface AuditLogProp {
    id: number;
    time: string;
    actor: string;
    actorType: string;
    action: string;
    hash: string;
    fullHash: string;
    status: string;
    category: string;
}

interface AuditProps {
    packs: PackProp[];
    logs: AuditLogProp[];
    canExportTax: boolean;
}

export default function AuditIndex({ packs, logs }: AuditProps) {
    const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
    const [sendingAlert, setSendingAlert] = useState(false);

    const visibleLogs = activeFilter === 'all' ? logs : logs.filter((row) => row.category === activeFilter);

    const filterTabs: { key: FilterCategory; label: string }[] = [
        { key: 'all', label: `Semua Log (${logs.length})` },
        { key: 'hitl', label: 'Otorisasi HITL' },
        { key: 'claim', label: 'Klaim & Sengketa' },
        { key: 'tax', label: 'Kepatuhan Pajak' },
        { key: 'pricing', label: 'Koreksi Harga' },
    ];

    const handleTriggerAlerts = () => {
        setSendingAlert(true);
        router.post('/audit/alerts/dispatch', {}, { preserveScroll: true, onFinish: () => setSendingAlert(false) });
    };

    return (
        <AppShell activeNav="audit" breadcrumb="Audit & Arsip">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary leading-tight">
                        Jejak Audit &amp; <span className="text-light-secondary">Arsip Kepatuhan</span>
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-muted mt-1">
                        Buku besar append-only ber-hash SHA-256 dan berkas PDF/CSV resmi hasil persetujuan HITL.
                    </p>
                </div>
                <button
                    type="button"
                    disabled={sendingAlert}
                    onClick={handleTriggerAlerts}
                    className="credix-btn-purple px-5 h-[44px] text-label-sm w-fit"
                >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                        notifications_active
                    </span>
                    <span>{sendingAlert ? 'Mengirim...' : 'Kirim Alert SLA & Rp 500 Jt (T4)'}</span>
                </button>
            </div>

            {/* Generated PDF / CSV Artifacts */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {packs.length === 0 ? (
                    <article className="md:col-span-3 optical-glass rounded-xl p-6 text-center">
                        <p className="font-title text-title-md font-semibold text-light-primary">
                            Belum ada berkas PDF/CSV diterbitkan
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-muted mt-1">
                            Setujui Gerbang A (Banding PDF), Gerbang B (Snapshot Harga), atau Gerbang C (CSV Coretax) di
                            Approval Inbox.
                        </p>
                    </article>
                ) : (
                    packs.map((artifact) => (
                        <article
                            key={artifact.id}
                            className="optical-glass rounded-xl p-5 flex flex-col justify-between gap-4"
                        >
                            <div className="flex flex-col gap-1.5">
                                <span className="font-mono text-mono-sm text-light-secondary">{artifact.category}</span>
                                <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                    {artifact.title}
                                </h2>
                                <p className="font-body text-body-sm text-light-on-surface-muted">
                                    {artifact.description}
                                </p>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-light-primary/10 gap-2">
                                <span
                                    className="font-mono text-[11px] text-light-on-healthy-soft truncate"
                                    title={artifact.fullHash}
                                >
                                    {artifact.status}
                                </span>
                                <a
                                    href={artifact.downloadUrl}
                                    className={
                                        artifact.primaryAction
                                            ? 'credix-btn-solid px-4 h-[36px] text-label-sm shrink-0'
                                            : 'credix-btn px-4 h-[36px] text-label-sm shrink-0'
                                    }
                                >
                                    Unduh
                                </a>
                            </div>
                        </article>
                    ))
                )}
            </section>

            {/* Filter Strip */}
            <div
                className="flex flex-wrap items-center gap-6 border-b border-light-primary/10"
                role="tablist"
                aria-label="Filter log audit"
            >
                {filterTabs.map((tab) => {
                    const isActive = tab.key === activeFilter;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveFilter(tab.key)}
                            className={
                                isActive
                                    ? 'pb-3 border-b-[3px] border-brand-purple-deep font-label text-label-lg font-semibold text-light-primary -mb-px'
                                    : 'pb-3 border-b-[3px] border-transparent font-label text-label-lg text-light-on-surface-muted -mb-px'
                            }
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Append-Only Ledger */}
            <section className="optical-glass rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-light-primary/10 pb-3">
                    <h2 className="font-title text-headline-md font-semibold text-light-primary">
                        Buku Besar Audit Append-Only
                    </h2>
                    <span className="font-mono text-mono-sm text-light-on-surface-muted">Immutability Lock: Aktif</span>
                </div>

                <div
                    tabIndex={0}
                    role="region"
                    aria-label="Tabel buku besar audit append-only"
                    className="overflow-x-auto"
                >
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-light-primary/10 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted">
                                <th className="py-2.5 pr-4">Waktu (UTC)</th>
                                <th className="py-2.5 pr-4">Aktor</th>
                                <th className="py-2.5 pr-4">Aksi Deterministik</th>
                                <th className="py-2.5 pr-4">Hash SHA-256</th>
                                <th className="py-2.5 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-light-primary/10 font-mono text-mono-sm tabular-nums">
                            {visibleLogs.map((row) => (
                                <tr key={row.id}>
                                    <td className="py-3.5 pr-4 text-light-on-surface-muted">{row.time}</td>
                                    <td className="py-3.5 pr-4 font-title font-semibold text-light-primary">
                                        {row.actor}
                                    </td>
                                    <td className="py-3.5 pr-4 font-body text-light-on-surface">{row.action}</td>
                                    <td className="py-3.5 pr-4 text-light-secondary" title={row.fullHash}>
                                        {row.hash}
                                    </td>
                                    <td className="py-3.5 text-right whitespace-nowrap">
                                        <span className="tag-healthy px-2.5 py-0.5 rounded-full text-light-on-healthy-soft whitespace-nowrap inline-block">
                                            {row.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </AppShell>
    );
}
