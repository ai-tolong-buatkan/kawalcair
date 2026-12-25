import { router, useForm } from '@inertiajs/react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';

import { AppShell } from '../../layouts/AppShell';

type IngestTab = 'mutation' | 'evidence' | 'hashes';

interface SchemaMapping {
    source: string;
    target: string;
    accuracy: string;
}

interface EvidenceProp {
    id: number;
    orderCode: string;
    platform: string;
    weight: string;
    description: string;
    hash: string;
    fullHash: string;
    imageUrl: string;
    uploadedBy: string;
}

interface IngestProps {
    totalOrders: number;
    storeCount: number;
    latestBatchHash: string;
    schemaMappings: SchemaMapping[];
    evidenceItems: EvidenceProp[];
    canIngestCsv: boolean;
    canUploadEvidence: boolean;
}

const INGEST_TABS: { key: IngestTab; label: string }[] = [
    { key: 'mutation', label: 'Mutasi Pencairan (CSV)' },
    { key: 'evidence', label: 'Brankas Foto Packing' },
    { key: 'hashes', label: 'Riwayat Hash SHA-256' },
];

export default function IngestIndex({
    totalOrders,
    storeCount,
    latestBatchHash,
    schemaMappings,
    evidenceItems,
    canIngestCsv,
    canUploadEvidence,
}: IngestProps) {
    const [activeTab, setActiveTab] = useState<IngestTab>('mutation');
    const [resetting, setResetting] = useState(false);
    const csvRef = useRef<HTMLInputElement | null>(null);
    const evRef = useRef<HTMLInputElement | null>(null);

    const csvForm = useForm<{ platform: string; file: File | null }>({
        platform: '',
        file: null,
    });

    const evForm = useForm<{
        order_code: string;
        platform: string;
        weight_grams: number;
        description: string;
        image: File | null;
    }>({
        order_code: '#SHP-2612-9001',
        platform: 'shopee',
        weight_grams: 1200,
        description: 'Foto timbangan & label resi sebelum serah kurir',
        image: null,
    });

    const handleCsvPicked = (event: ChangeEvent<HTMLInputElement>) => {
        const picked = event.target.files?.[0] ?? null;
        csvForm.setData('file', picked);
    };

    const submitCsv = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!csvForm.data.file) {
            return;
        }
        csvForm.post('/ingest/csv', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                csvForm.reset();
                if (csvRef.current) {
                    csvRef.current.value = '';
                }
            },
        });
    };

    const submitEvidence = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!evForm.data.image) {
            return;
        }
        evForm.post('/ingest/evidence', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                evForm.reset('image');
                if (evRef.current) {
                    evRef.current.value = '';
                }
            },
        });
    };

    const handleResetSandbox = () => {
        setResetting(true);
        router.post('/sandbox/reset', {}, { preserveScroll: true, onFinish: () => setResetting(false) });
    };

    return (
        <AppShell activeNav="ingest" breadcrumb="Impor & Vault">
            <div className="flex flex-col gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary leading-tight">
                        Impor Data &amp; <span className="text-light-secondary">Brankas Bukti</span>
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-muted mt-1">
                        {totalOrders} transaksi aktif dari {storeCount} toko · {evidenceItems.length} bukti packing
                        ber-hash SHA-256.
                    </p>
                </div>

                <div
                    className="flex flex-wrap items-center gap-6 border-b border-light-primary/10"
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
                                        ? 'pb-3 border-b-[3px] border-brand-purple-deep font-label text-label-lg font-semibold text-light-primary -mb-px'
                                        : 'pb-3 border-b-[3px] border-transparent font-label text-label-lg text-light-on-surface-muted -mb-px'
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
                    <div className="flex items-center justify-between border-b border-light-primary/10 pb-3.5">
                        <h2 className="font-title text-headline-md font-semibold text-light-primary">
                            Riwayat Hash SHA-256 Terverifikasi
                        </h2>
                        <span className="font-mono text-mono-sm text-light-on-surface-muted">
                            {evidenceItems.length + 1} Artefak Terkunci
                        </span>
                    </div>

                    <div tabIndex={0} role="region" aria-label="Tabel riwayat hash SHA-256" className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-light-primary/10 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted">
                                    <th className="py-2.5 pr-4">Berkas / Order</th>
                                    <th className="py-2.5 pr-4">Kanal</th>
                                    <th className="py-2.5 pr-4">Ringkasan Hash</th>
                                    <th className="py-2.5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-light-primary/10 font-mono text-mono-sm">
                                <tr>
                                    <td className="py-3 pr-4 text-light-on-surface">
                                        Batch Mutasi ({totalOrders} order)
                                    </td>
                                    <td className="py-3 pr-4 text-light-secondary">Multi-Kanal</td>
                                    <td className="py-3 pr-4">{latestBatchHash}</td>
                                    <td className="py-3 text-right">
                                        <span className="tag-healthy px-2.5 py-0.5 rounded-full text-light-on-healthy-soft">
                                            Siap Audit
                                        </span>
                                    </td>
                                </tr>
                                {evidenceItems.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-3 pr-4 text-light-on-surface">{item.orderCode}</td>
                                        <td className="py-3 pr-4 text-light-secondary uppercase">{item.platform}</td>
                                        <td className="py-3 pr-4" title={item.fullHash}>
                                            {item.hash.replace('SHA-256: ', '')}
                                        </td>
                                        <td className="py-3 text-right">
                                            <span className="tag-healthy px-2.5 py-0.5 rounded-full text-light-on-healthy-soft">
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
                    {activeTab === 'mutation' && (
                        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-stretch">
                            <form
                                onSubmit={submitCsv}
                                className="lg:col-span-5 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4"
                            >
                                <div className="border border-dashed border-light-secondary/45 rounded-lg p-5 flex flex-col items-center text-center gap-2.5">
                                    <span
                                        className="material-symbols-outlined text-[28px] text-light-secondary"
                                        aria-hidden="true"
                                    >
                                        upload_file
                                    </span>
                                    <div>
                                        <p className="font-title text-title-md font-semibold text-light-primary">
                                            Unggah file mutasi CSV
                                        </p>
                                        <p className="font-body text-body-sm text-light-on-surface-muted mt-1">
                                            Shopee, TikTok Shop, &amp; Tokopedia (.csv · idempoten anti duplikat)
                                        </p>
                                    </div>

                                    {!canIngestCsv && (
                                        <p className="tag-warning px-3 py-1 rounded-full font-body text-[12px] text-light-on-warning-soft">
                                            Peran saat ini hanya baca CSV (khusus Owner / Admin Keuangan)
                                        </p>
                                    )}

                                    <div className="w-full flex flex-col gap-2 text-left mt-1">
                                        <select
                                            aria-label="Pilih kanal CSV"
                                            value={csvForm.data.platform}
                                            onChange={(e) => csvForm.setData('platform', e.target.value)}
                                            className="optical-well rounded-md px-3 py-1.5 font-label text-label-sm"
                                        >
                                            <option value="">Deteksi otomatis kanal</option>
                                            <option value="shopee">Shopee</option>
                                            <option value="tiktok">TikTok Shop</option>
                                            <option value="tokopedia">Tokopedia</option>
                                        </select>
                                        <input
                                            ref={csvRef}
                                            type="file"
                                            accept=".csv,text/csv"
                                            disabled={!canIngestCsv}
                                            onChange={handleCsvPicked}
                                            className="optical-well rounded-md px-2.5 py-1.5 font-mono text-[12px] w-full"
                                        />
                                        {csvForm.errors.file && (
                                            <span className="font-body text-[12px] text-light-urgent">
                                                {csvForm.errors.file}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                                        <button
                                            type="submit"
                                            disabled={!canIngestCsv || !csvForm.data.file || csvForm.processing}
                                            className="credix-btn-purple px-5 h-[40px] text-label-sm"
                                        >
                                            {csvForm.processing ? 'Memproses...' : 'Impor CSV ke DB'}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={resetting}
                                            onClick={handleResetSandbox}
                                            className="optical-well px-4 h-[40px] rounded-full font-label text-label-sm font-semibold text-light-primary disabled:opacity-50"
                                        >
                                            {resetting ? 'Memuat...' : 'Muat / Reset 450 Order'}
                                        </button>
                                    </div>
                                </div>

                                <div className="optical-well rounded-lg p-4 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="font-mono text-mono-md font-medium text-light-primary truncate">
                                            {totalOrders} Order Tersimpan
                                        </p>
                                        <p className="font-mono text-mono-sm text-light-on-surface-muted">
                                            Batch SHA-256: {latestBatchHash}
                                        </p>
                                    </div>
                                    <span className="tag-healthy px-2.5 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft shrink-0">
                                        Siap Audit
                                    </span>
                                </div>
                            </form>

                            <div className="lg:col-span-7 optical-glass rounded-xl p-5 flex flex-col justify-between gap-3">
                                <div className="flex items-center justify-between border-b border-light-primary/10 pb-3.5">
                                    <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                        Pemetaan Skema Deterministik
                                    </h2>
                                    <span className="font-mono text-mono-sm text-light-on-surface-muted">
                                        Smart Schema Mapper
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
                                            <tr className="border-b border-light-primary/10 font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted">
                                                <th className="py-2.5 pr-4">Kolom Sumber</th>
                                                <th className="py-2.5 pr-4">Skema KawalCair</th>
                                                <th className="py-2.5 text-right">Akurasi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-light-primary/10 font-mono text-mono-sm">
                                            {schemaMappings.map((row) => (
                                                <tr key={row.target}>
                                                    <td className="py-3 pr-4 text-light-on-surface">{row.source}</td>
                                                    <td className="py-3 pr-4 text-light-secondary">{row.target}</td>
                                                    <td className="py-3 text-right tabular-nums text-light-on-healthy-soft">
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

                    {/* Evidence Upload Form */}
                    {activeTab === 'evidence' && (
                        <form
                            onSubmit={submitEvidence}
                            className="optical-glass rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                        >
                            <div className="md:col-span-3 flex flex-col gap-1">
                                <label className="font-label text-label-sm" htmlFor="ev-order">
                                    Kode Order
                                </label>
                                <input
                                    id="ev-order"
                                    type="text"
                                    value={evForm.data.order_code}
                                    onChange={(e) => evForm.setData('order_code', e.target.value)}
                                    required
                                    className="optical-well rounded-md px-3 py-2 font-mono text-mono-sm"
                                />
                            </div>
                            <div className="md:col-span-2 flex flex-col gap-1">
                                <label className="font-label text-label-sm" htmlFor="ev-platform">
                                    Kanal
                                </label>
                                <select
                                    id="ev-platform"
                                    value={evForm.data.platform}
                                    onChange={(e) => evForm.setData('platform', e.target.value)}
                                    className="optical-well rounded-md px-3 py-2 font-label text-label-sm"
                                >
                                    <option value="shopee">Shopee</option>
                                    <option value="tiktok">TikTok Shop</option>
                                    <option value="tokopedia">Tokopedia</option>
                                </select>
                            </div>
                            <div className="md:col-span-2 flex flex-col gap-1">
                                <label className="font-label text-label-sm" htmlFor="ev-weight">
                                    Berat (gram)
                                </label>
                                <input
                                    id="ev-weight"
                                    type="number"
                                    min={0}
                                    value={evForm.data.weight_grams}
                                    onChange={(e) => evForm.setData('weight_grams', Number(e.target.value))}
                                    className="optical-well rounded-md px-3 py-2 font-mono text-mono-sm"
                                />
                            </div>
                            <div className="md:col-span-3 flex flex-col gap-1">
                                <label className="font-label text-label-sm" htmlFor="ev-file">
                                    Foto Bukti Packing
                                </label>
                                <input
                                    ref={evRef}
                                    id="ev-file"
                                    type="file"
                                    accept="image/*,.pdf"
                                    disabled={!canUploadEvidence}
                                    onChange={(e) => evForm.setData('image', e.target.files?.[0] ?? null)}
                                    className="optical-well rounded-md px-2 py-1.5 font-mono text-[11px]"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button
                                    type="submit"
                                    disabled={!canUploadEvidence || !evForm.data.image || evForm.processing}
                                    className="credix-btn-purple w-full h-[40px] px-4 text-label-sm"
                                >
                                    {evForm.processing ? 'Menyimpan...' : 'Simpan Bukti'}
                                </button>
                            </div>
                            <div className="md:col-span-12 flex flex-col gap-1">
                                <label className="font-label text-label-sm" htmlFor="ev-desc">
                                    Catatan Bukti
                                </label>
                                <input
                                    id="ev-desc"
                                    type="text"
                                    value={evForm.data.description}
                                    onChange={(e) => evForm.setData('description', e.target.value)}
                                    required
                                    className="optical-well rounded-md px-3 py-1.5 font-body text-body-sm"
                                />
                            </div>
                        </form>
                    )}

                    {/* Evidence Filmstrip */}
                    <section className="optical-glass rounded-xl p-5 flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-primary/10 pb-3.5">
                            <div>
                                <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                    Filmstrip Bukti Packing &amp; Timbangan
                                </h2>
                                <p className="font-body text-body-sm text-light-on-surface-muted">
                                    Otomatis tertaut ke lampiran PDF Berkas Banding di Gerbang A
                                </p>
                            </div>
                            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                                {evidenceItems.length} Bukti Terverifikasi
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {evidenceItems.map((item) => (
                                <article
                                    key={item.id}
                                    className="optical-well rounded-lg overflow-hidden flex flex-col"
                                >
                                    <img
                                        src={item.imageUrl}
                                        alt={`Bukti packing order ${item.orderCode}`}
                                        className="w-full h-44 object-cover border-b border-light-primary/10"
                                    />
                                    <div className="p-4 flex flex-col gap-1.5">
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-mono-md font-semibold text-light-primary">
                                                {item.orderCode}
                                            </span>
                                            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                                                {item.weight}
                                            </span>
                                        </div>
                                        <p className="font-body text-body-sm text-light-on-surface-muted">
                                            {item.description}
                                        </p>
                                        <p
                                            className="font-mono text-mono-sm text-light-on-surface-muted pt-1 border-t border-light-primary/10"
                                            title={item.fullHash}
                                        >
                                            {item.hash}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </>
            )}
        </AppShell>
    );
}
