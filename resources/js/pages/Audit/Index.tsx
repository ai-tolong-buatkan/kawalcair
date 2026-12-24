import { useEffect, useState } from 'react';

import { AUDIT_ARTIFACTS, AUDIT_LEDGER_LOGS, type AuditLogCategory } from '../../data/kawalcairStatic';
import { AppShell } from '../../layouts/AppShell';

const FILTER_TABS: { key: AuditLogCategory; label: string }[] = [
    { key: 'all', label: 'Semua Log (128)' },
    { key: 'hitl', label: 'Otorisasi HITL' },
    { key: 'claim', label: 'Klaim & Sengketa' },
    { key: 'tax', label: 'Kepatuhan Pajak' },
];

export default function AuditIndex() {
    const [activeFilter, setActiveFilter] = useState<AuditLogCategory>('all');
    const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(null);

    const visibleLogs =
        activeFilter === 'all' ? AUDIT_LEDGER_LOGS : AUDIT_LEDGER_LOGS.filter((row) => row.category === activeFilter);

    const selectedArtifact = AUDIT_ARTIFACTS.find((item) => item.id === selectedArtifactId) ?? null;

    useEffect(() => {
        if (!selectedArtifact) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setSelectedArtifactId(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedArtifact]);

    return (
        <AppShell activeNav="audit" breadcrumb="Audit & Arsip">
            {/* Editorial Title */}
            <div>
                <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary dark:text-dark-primary leading-tight">
                    Jejak Audit &amp;{' '}
                    <em className="italic text-light-secondary dark:text-dark-secondary">Arsip Kepatuhan</em>
                </h1>
                <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                    Buku besar append-only ber-hash SHA-256 dan paket bukti terverifikasi untuk sanggahan marketplace
                    &amp; pajak.
                </p>
            </div>

            {/* 3 Crisp Artifact Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {AUDIT_ARTIFACTS.map((artifact) => (
                    <article
                        key={artifact.id}
                        className="optical-glass rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                        <div className="flex flex-col gap-1.5">
                            <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                                {artifact.category}
                            </span>
                            <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                {artifact.title}
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                {artifact.description}
                            </p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-light-primary/10 dark:border-dark-primary/15">
                            <span
                                className={
                                    artifact.statusTone === 'healthy'
                                        ? 'font-mono text-mono-sm text-light-on-healthy-soft dark:text-dark-healthy'
                                        : 'font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted'
                                }
                            >
                                {artifact.status}
                            </span>
                            <button
                                type="button"
                                onClick={() => setSelectedArtifactId(artifact.id)}
                                className={
                                    artifact.primaryAction
                                        ? 'btn-arch-primary px-3 py-1.5 rounded-md font-label text-label-sm font-medium'
                                        : 'optical-well px-3 py-1.5 rounded-md font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary'
                                }
                            >
                                {artifact.actionLabel}
                            </button>
                        </div>
                    </article>
                ))}
            </section>

            {selectedArtifact && (
                <section
                    role="dialog"
                    aria-label={`Pratinjau ${selectedArtifact.title}`}
                    className="optical-glass rounded-xl p-5 border-l-4 border-l-light-secondary dark:border-l-dark-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                    <div className="flex flex-col gap-1">
                        <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                            {selectedArtifact.category} · {selectedArtifact.status}
                        </span>
                        <p className="font-title text-title-md font-semibold text-light-primary dark:text-dark-primary">
                            {selectedArtifact.title}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            {selectedArtifact.description}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setSelectedArtifactId(null)}
                        className="optical-well px-3.5 py-1.5 rounded-md font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary shrink-0 self-start sm:self-center"
                    >
                        Tutup Pratinjau
                    </button>
                </section>
            )}

            {/* Quiet Text-Tab Filter Strip */}
            <div
                className="flex flex-wrap items-center gap-6 border-b border-light-primary/10 dark:border-dark-primary/15"
                role="tablist"
                aria-label="Filter log audit"
            >
                {FILTER_TABS.map((tab) => {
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
                                    ? 'pb-3 border-b-2 border-light-primary dark:border-dark-primary font-label text-label-lg font-semibold text-light-primary dark:text-dark-primary'
                                    : 'pb-3 border-b-2 border-transparent font-label text-label-lg text-light-on-surface-muted dark:text-dark-on-surface-muted'
                            }
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Append-Only Optical Glass Ledger */}
            <section className="optical-glass rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-3">
                    <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                        Buku Besar Audit Append-Only
                    </h2>
                    <span className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        Immutability Lock: Aktif
                    </span>
                </div>

                <div
                    tabIndex={0}
                    role="region"
                    aria-label="Tabel buku besar audit append-only"
                    className="overflow-x-auto"
                >
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-light-primary/10 dark:border-dark-primary/15 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                <th className="py-2.5 pr-4">Waktu (WIB)</th>
                                <th className="py-2.5 pr-4">Aktor</th>
                                <th className="py-2.5 pr-4">Aksi Deterministik</th>
                                <th className="py-2.5 pr-4">Hash SHA-256</th>
                                <th className="py-2.5 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm tabular-nums">
                            {visibleLogs.map((row) => (
                                <tr key={`${row.time}-${row.hash}`}>
                                    <td className="py-3.5 pr-4 text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                        {row.time}
                                    </td>
                                    <td className="py-3.5 pr-4 font-title font-semibold text-light-primary dark:text-dark-primary">
                                        {row.actor}
                                    </td>
                                    <td className="py-3.5 pr-4 font-body text-light-on-surface dark:text-dark-on-surface">
                                        {row.action}
                                    </td>
                                    <td className="py-3.5 pr-4 text-light-secondary dark:text-dark-secondary">
                                        {row.hash}
                                    </td>
                                    <td className="py-3.5 text-right">
                                        <span className="tag-healthy px-2 py-0.5 rounded-full text-light-on-healthy-soft dark:text-dark-healthy">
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
