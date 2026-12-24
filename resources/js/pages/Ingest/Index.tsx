import { useRef, useState, type ChangeEvent } from 'react';

import { INGEST_EVIDENCE_ITEMS, INGEST_SCHEMA_MAPPINGS } from '../../data/kawalcairStatic';
import { AppShell } from '../../layouts/AppShell';

type IngestTab = 'mutation' | 'evidence' | 'hashes';

const INGEST_TABS: { key: IngestTab; label: string }[] = [
    { key: 'mutation', label: 'Mutasi Pencairan (CSV/XLSX)' },
    { key: 'evidence', label: 'Brankas Foto Packing' },
    { key: 'hashes', label: 'Riwayat Hash SHA-256' },
];

export default function IngestIndex() {
    const [activeTab, setActiveTab] = useState<IngestTab>('mutation');
    const [sampleLoaded, setSampleLoaded] = useState(false);
    const [fileName, setFileName] = useState('shopee_payout_des26.xlsx');
    const [fileMeta, setFileMeta] = useState('450 baris · 1,2 MB · Tervalidasi');
    const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const picked = event.target.files?.[0];
        if (!picked) {
            return;
        }
        const sizeKb = Math.max(1, Math.round(picked.size / 1024));
        setFileName(picked.name);
        setFileMeta(`${sizeKb.toLocaleString('id-ID')} KB · Tervalidasi`);
        setSampleLoaded(true);
    };

    return (
        <AppShell activeNav="ingest" breadcrumb="Impor & Vault">
            {/* Editorial Title & Underline Tab Bar */}
            <div className="flex flex-col gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary dark:text-dark-primary leading-tight">
                        Impor Data &amp;{' '}
                        <em className="italic text-light-secondary dark:text-dark-secondary">Brankas Bukti</em>
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                        Unggah mutasi pencairan multi-kanal dan arsipkan bukti packing ber-hash SHA-256.
                    </p>
                </div>

                <div
                    className="flex flex-wrap items-center gap-6 border-b border-light-primary/10 dark:border-dark-primary/15"
                    role="tablist"
                    aria-label="Bagian Impor & Vault"
                >
                    {INGEST_TABS.map((tab) => {
                        const isActive = tab.key === activeTab;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveTab(tab.key)}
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

            {activeTab === 'hashes' ? (
                <section className="optical-glass rounded-xl p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-3.5">
                        <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                            Riwayat Hash SHA-256 Terverifikasi
                        </h2>
                        <span className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            4 Artefak Terkunci
                        </span>
                    </div>

                    <div tabIndex={0} role="region" aria-label="Tabel riwayat hash SHA-256" className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-light-primary/10 dark:border-dark-primary/15 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                    <th className="py-2.5 pr-4">Berkas / Order</th>
                                    <th className="py-2.5 pr-4">Kanal</th>
                                    <th className="py-2.5 pr-4">Ringkasan Hash</th>
                                    <th className="py-2.5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm">
                                <tr>
                                    <td className="py-3 pr-4 text-light-on-surface dark:text-dark-on-surface">
                                        {fileName}
                                    </td>
                                    <td className="py-3 pr-4 text-light-secondary dark:text-dark-secondary">Shopee</td>
                                    <td className="py-3 pr-4">8f4c219a...e91a</td>
                                    <td className="py-3 text-right">
                                        <span className="tag-healthy px-2.5 py-0.5 rounded-full text-light-on-healthy-soft dark:text-dark-healthy">
                                            Siap Audit
                                        </span>
                                    </td>
                                </tr>
                                {INGEST_EVIDENCE_ITEMS.map((item) => (
                                    <tr key={item.orderCode}>
                                        <td className="py-3 pr-4 text-light-on-surface dark:text-dark-on-surface">
                                            {item.orderCode}
                                        </td>
                                        <td className="py-3 pr-4 text-light-secondary dark:text-dark-secondary">
                                            {item.description.split(' · ')[0]}
                                        </td>
                                        <td className="py-3 pr-4">{item.hash.replace('SHA-256: ', '')}</td>
                                        <td className="py-3 text-right">
                                            <span className="tag-healthy px-2.5 py-0.5 rounded-full text-light-on-healthy-soft dark:text-dark-healthy">
                                                Terverifikasi
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            ) : (
                <>
                    {/* 5/12 Dropzone + 7/12 Schema Mapper */}
                    {activeTab === 'mutation' && (
                        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-stretch">
                            <div className="lg:col-span-5 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                                <div className="border border-dashed border-light-secondary/45 dark:border-dark-secondary/45 rounded-lg p-5 flex flex-col items-center text-center gap-2.5">
                                    <span
                                        className="material-symbols-outlined text-[28px] text-light-secondary dark:text-dark-secondary"
                                        aria-hidden="true"
                                    >
                                        upload_file
                                    </span>
                                    <div>
                                        <p className="font-title text-title-md font-semibold text-light-primary dark:text-dark-primary">
                                            Tarik &amp; lepas file mutasi marketplace
                                        </p>
                                        <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                                            Mendukung ekspor Shopee, TikTok Shop, &amp; Tokopedia (.csv / .xlsx)
                                        </p>
                                    </div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".csv,.xlsx"
                                        className="sr-only"
                                        aria-label="Pilih berkas mutasi CSV atau XLSX"
                                        onChange={handleFileChange}
                                    />
                                    <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                                        <button
                                            type="button"
                                            id="load-sample-btn"
                                            onClick={() => setSampleLoaded(true)}
                                            className="btn-arch-primary px-4 py-2 rounded-lg font-label text-label-sm font-medium"
                                        >
                                            {sampleLoaded ? '450 Baris Termuat' : 'Muat Sampel Shopee Des 2026'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="optical-well px-3 py-2 rounded-lg font-label text-label-sm font-medium text-light-primary dark:text-dark-primary"
                                        >
                                            Pilih File
                                        </button>
                                    </div>
                                </div>

                                <div className="optical-well rounded-lg p-4 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="font-mono text-mono-md font-medium text-light-primary dark:text-dark-primary truncate">
                                            {fileName}
                                        </p>
                                        <p className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted tabular-nums">
                                            {fileMeta}
                                        </p>
                                    </div>
                                    <span className="tag-healthy px-2.5 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft dark:text-dark-healthy shrink-0">
                                        Siap Audit
                                    </span>
                                </div>
                            </div>

                            <div className="lg:col-span-7 optical-glass rounded-xl p-5 flex flex-col justify-between gap-3">
                                <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-3.5">
                                    <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                        Pemetaan Skema Deterministik
                                    </h2>
                                    <span className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                        4 Kolom Utama
                                    </span>
                                </div>

                                <div
                                    tabIndex={0}
                                    role="region"
                                    aria-label="Tabel pemetaan skema deterministik"
                                    className="overflow-x-auto"
                                >
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-light-primary/10 dark:border-dark-primary/15 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                                <th className="py-2.5 pr-4">Kolom Sumber</th>
                                                <th className="py-2.5 pr-4">Skema KawalCair</th>
                                                <th className="py-2.5 text-right">Akurasi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm">
                                            {INGEST_SCHEMA_MAPPINGS.map((row) => (
                                                <tr key={row.target}>
                                                    <td className="py-3 pr-4 text-light-on-surface dark:text-dark-on-surface">
                                                        {row.source}
                                                    </td>
                                                    <td className="py-3 pr-4 text-light-secondary dark:text-dark-secondary">
                                                        {row.target}
                                                    </td>
                                                    <td className="py-3 text-right tabular-nums text-light-on-healthy-soft dark:text-dark-healthy">
                                                        {row.accuracy}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* 3-Photo Evidence Filmstrip */}
                    <section className="optical-glass rounded-xl p-5 flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-primary/10 dark:border-dark-primary/15 pb-3.5">
                            <div>
                                <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                    Filmstrip Bukti Packing &amp; Timbangan
                                </h2>
                                <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                    Bukti foto terenkripsi SHA-256 untuk sanggahan selisih berat ekspedisi
                                </p>
                            </div>
                            <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                                3 Bukti Terverifikasi
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {INGEST_EVIDENCE_ITEMS.map((item) => {
                                const isBroken = Boolean(brokenImages[item.orderCode]);
                                return (
                                    <article
                                        key={item.orderCode}
                                        className="optical-well rounded-lg overflow-hidden flex flex-col"
                                    >
                                        {isBroken ? (
                                            <div className="w-full h-44 bg-light-surface-muted dark:bg-dark-surface-muted border-b border-light-primary/10 dark:border-dark-primary/15 flex flex-col items-center justify-center gap-1.5 px-4 text-center">
                                                <span
                                                    className="material-symbols-outlined text-[24px] text-light-secondary dark:text-dark-secondary"
                                                    aria-hidden="true"
                                                >
                                                    photo_camera
                                                </span>
                                                <span className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                                    {item.orderCode} · {item.weight}
                                                </span>
                                            </div>
                                        ) : (
                                            <img
                                                src={item.imageUrl}
                                                alt={item.alt}
                                                onError={() =>
                                                    setBrokenImages((prev) => ({ ...prev, [item.orderCode]: true }))
                                                }
                                                className="w-full h-44 object-cover border-b border-light-primary/10 dark:border-dark-primary/15"
                                            />
                                        )}
                                        <div className="p-4 flex flex-col gap-1.5">
                                            <div className="flex items-center justify-between">
                                                <span className="font-mono text-mono-md font-semibold text-light-primary dark:text-dark-primary">
                                                    {item.orderCode}
                                                </span>
                                                <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                                                    {item.weight}
                                                </span>
                                            </div>
                                            <p className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                                {item.description}
                                            </p>
                                            <p className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted pt-1 border-t border-light-primary/10 dark:border-dark-primary/15">
                                                {item.hash}
                                            </p>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                </>
            )}
        </AppShell>
    );
}
