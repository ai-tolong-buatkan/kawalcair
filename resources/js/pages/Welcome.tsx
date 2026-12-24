import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import {
    INITIAL_BLEEDING_SKUS,
    INITIAL_DISPUTE_ITEMS,
    INITIAL_SAMPLE_FILES,
    MERCHANT_INFO,
    TAX_AUDIT_SUMMARY,
    type AuditLogEntry,
    type BleedingSku,
    type DisputeItem,
    type ReplanNote,
    type SampleFile,
} from '../data/kawalcairSample';

interface Props {
    laravelVersion: string;
}

type SimMode = 'empty' | 'running' | 'hitl' | 'completed';
type GateKey = 'A' | 'B' | 'C';
type GateStatus = 'awaiting' | 'approved' | 'rejected';

interface GateState {
    status: GateStatus;
    token: string | null;
}

function formatRp(amount: number, showPlus = false): string {
    const rounded = Math.round(amount);
    const sign = rounded < 0 ? '-' : showPlus && rounded > 0 ? '+' : '';
    return `${sign}Rp${Math.abs(rounded).toLocaleString('id-ID')}`;
}

function computeSkuMetrics(sku: BleedingSku, price: number, pauseCod: boolean) {
    const netAfterFee = price * (1 - sku.feeRate);
    const effectiveCodCost = pauseCod
        ? sku.codReturnCostPerUnit - sku.codReturnSavedPerUnit
        : sku.codReturnCostPerUnit;
    const profitPerUnit = Math.round(netAfterFee - sku.hpp - effectiveCodCost);
    const monthlyProfit = profitPerUnit * sku.monthlyUnits;
    const marginPct = price > 0 ? ((profitPerUnit / price) * 100).toFixed(1) : '0.0';

    return { profitPerUnit, monthlyProfit, marginPct };
}

function createApprovalToken(gate: GateKey): string {
    const suffix = Math.random().toString(16).slice(2, 10);
    return `appr_${gate.toLowerCase()}_${suffix}`;
}

function currentWibTime(): string {
    return `${new Date().toTimeString().slice(0, 8)} WIB`;
}

const AUTONOMOUS_TOOLS = [
    {
        fn: 'ingest_settlement_files()',
        detail: '450 baris Shopee, TikTok Shop, Tokopedia + e-Bupot dinormalkan',
    },
    {
        fn: 'run_payout_forensics()',
        detail: '14 selisih ditemukan (Rp2.840.000) · 3 order SLA < 48 jam',
    },
    {
        fn: 'audit_pmk37_tax_compliance()',
        detail: 'Lebih potong PPh 22 Rp412.500 · Omzet Rp468 jt (93,6%)',
    },
    {
        fn: 'detect_bleeding_skus()',
        detail: '2 SKU best-seller rugi bersih -Rp1.320.000 (retur COD 18%)',
    },
] as const;

const PROMPT_PRESETS = [
    {
        label: 'Audit Lengkap 3 Toko',
        text: 'Audit pencairan Shopee, TikTok, dan Tokopedia bulan ini, kejar selisih & salah potong PPh 22, amankan SKU rugi',
    },
    {
        label: 'Fokus Klaim SLA < 48 Jam',
        text: 'Prioritaskan klaim selisih ongkir retur COD yang sisa SLA kurang dari 48 jam dan siapkan PDF banding',
    },
    {
        label: 'Cek Pajak PMK 37/2025',
        text: 'Rekonsiliasi potongan PPh 22 0,5% PMK 37/2025 dengan voucher toko dan cek ambang omzet Rp500 juta',
    },
] as const;

export default function Welcome({ laravelVersion }: Props) {
    const [mode, setMode] = useState<SimMode>('hitl');
    const [filesLoaded, setFilesLoaded] = useState<boolean>(true);
    const [files, setFiles] = useState<SampleFile[]>(INITIAL_SAMPLE_FILES);
    const [prompt, setPrompt] = useState<string>(PROMPT_PRESETS[0].text);
    const [runningStep, setRunningStep] = useState<number>(4);

    const [disputes, setDisputes] = useState<DisputeItem[]>(INITIAL_DISPUTE_ITEMS);
    const [skus, setSkus] = useState<BleedingSku[]>(INITIAL_BLEEDING_SKUS);

    const [gates, setGates] = useState<Record<GateKey, GateState>>({
        A: { status: 'awaiting', token: null },
        B: { status: 'awaiting', token: null },
        C: { status: 'awaiting', token: null },
    });

    const [openRejectGate, setOpenRejectGate] = useState<GateKey | null>(null);
    const [rejectInputs, setRejectInputs] = useState<Record<GateKey, string>>({
        A: '',
        B: '',
        C: '',
    });

    const [replanNotes, setReplanNotes] = useState<ReplanNote[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
    const [showPdfModal, setShowPdfModal] = useState<boolean>(false);

    const simTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const stopSimTimer = () => {
        if (simTimerRef.current !== null) {
            clearInterval(simTimerRef.current);
            simTimerRef.current = null;
        }
    };

    useEffect(() => {
        return () => stopSimTimer();
    }, []);

    const selectedDisputes = disputes.filter((item) => item.included);
    const selectedClaimTotal = selectedDisputes.reduce((sum, item) => sum + item.amount, 0);

    const totalOrdersLoaded = files
        .filter((f) => f.channel !== 'Coretax DJP')
        .reduce((sum, f) => sum + f.rows, 0);

    const totalOldMonthlySkuProfit = skus.reduce(
        (sum, sku) => sum + computeSkuMetrics(sku, sku.oldPrice, false).monthlyProfit,
        0,
    );
    const totalNewMonthlySkuProfit = skus.reduce(
        (sum, sku) => sum + computeSkuMetrics(sku, sku.draftPrice, sku.pauseHighRiskCod).monthlyProfit,
        0,
    );
    const projectedMonthlyGain = totalNewMonthlySkuProfit - totalOldMonthlySkuProfit;

    const allGatesApproved =
        gates.A.status === 'approved' &&
        gates.B.status === 'approved' &&
        gates.C.status === 'approved';

    const startAgentSimulation = () => {
        stopSimTimer();
        if (!filesLoaded) {
            setFilesLoaded(true);
            setFiles(INITIAL_SAMPLE_FILES);
        }
        setMode('running');
        setRunningStep(0);
        setGates({
            A: { status: 'awaiting', token: null },
            B: { status: 'awaiting', token: null },
            C: { status: 'awaiting', token: null },
        });

        let step = 0;
        simTimerRef.current = setInterval(() => {
            step += 1;
            if (step >= 4) {
                stopSimTimer();
                setRunningStep(4);
                setMode('hitl');
            } else {
                setRunningStep(step);
            }
        }, 600);
    };

    const handleSwitchMode = (target: SimMode) => {
        stopSimTimer();
        setOpenRejectGate(null);

        if (target === 'empty') {
            setMode('empty');
            setFilesLoaded(false);
            setGates({
                A: { status: 'awaiting', token: null },
                B: { status: 'awaiting', token: null },
                C: { status: 'awaiting', token: null },
            });
            setAuditLogs([]);
            setReplanNotes([]);
            return;
        }

        if (target === 'running') {
            startAgentSimulation();
            return;
        }

        if (target === 'hitl') {
            setMode('hitl');
            setFilesLoaded(true);
            setFiles(INITIAL_SAMPLE_FILES);
            setRunningStep(4);
            setGates({
                A: { status: 'awaiting', token: null },
                B: { status: 'awaiting', token: null },
                C: { status: 'awaiting', token: null },
            });
            return;
        }

        const tokA = gates.A.token ?? createApprovalToken('A');
        const tokB = gates.B.token ?? createApprovalToken('B');
        const tokC = gates.C.token ?? createApprovalToken('C');

        setMode('completed');
        setFilesLoaded(true);
        setFiles(INITIAL_SAMPLE_FILES);
        setRunningStep(4);
        setGates({
            A: { status: 'approved', token: tokA },
            B: { status: 'approved', token: tokB },
            C: { status: 'approved', token: tokC },
        });

        if (auditLogs.length === 0) {
            const t = currentWibTime();
            setAuditLogs([
                {
                    id: tokC,
                    action: 'Gate C · Kunci Kertas Kerja Coretax',
                    token: tokC,
                    time: t,
                    summary: 'Selisih PPh 22 Rp412.500 dikunci & CSV Coretax siap lapor.',
                },
                {
                    id: tokB,
                    action: 'Gate B · Update Proteksi Margin SKU',
                    token: tokB,
                    time: t,
                    summary: '2 SKU bleeding diperbarui harganya & Pause COD zona >15% aktif.',
                },
                {
                    id: tokA,
                    action: 'Gate A · Dispatch Berkas Banding PDF',
                    token: tokA,
                    time: t,
                    summary: `Klaim ${formatRp(selectedClaimTotal)} dikirim ke PDF & Webhook Telegram.`,
                },
            ]);
        }
    };

    const handleCustomFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const uploaded = Array.from(event.target.files ?? []);
        if (uploaded.length === 0) return;

        const colors = ['bg-orange-500', 'bg-sky-500', 'bg-emerald-500', 'bg-indigo-500'];
        setFilesLoaded(true);
        setFiles(
            uploaded.map((file, idx) => ({
                name: file.name,
                channel: 'Upload Lokal',
                dotColor: colors[idx % colors.length],
                rows: 110 + idx * 35,
            })),
        );
    };

    const toggleDisputeItem = (id: string) => {
        setDisputes((prev) =>
            prev.map((item) => (item.id === id ? { ...item, included: !item.included } : item)),
        );
    };

    const updateSkuPrice = (id: string, rawValue: string) => {
        const parsed = Number(rawValue) || 0;
        setSkus((prev) => prev.map((s) => (s.id === id ? { ...s, draftPrice: parsed } : s)));
    };

    const toggleSkuCodPause = (id: string) => {
        setSkus((prev) =>
            prev.map((s) => (s.id === id ? { ...s, pauseHighRiskCod: !s.pauseHighRiskCod } : s)),
        );
    };

    const resetSkuRecommendations = () => {
        setSkus((prev) =>
            prev.map((s) => ({
                ...s,
                draftPrice: s.recommendedPrice,
                pauseHighRiskCod: true,
            })),
        );
    };

    const downloadCoretaxCsv = () => {
        const csvText = TAX_AUDIT_SUMMARY.csvRows.map((row) => row.join(',')).join('\n');
        const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'kertas_kerja_coretax_pmk37_des2026.csv';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    };

    const approveGate = (gate: GateKey) => {
        if (gate === 'C' && gates.C.status === 'approved') {
            downloadCoretaxCsv();
            return;
        }

        const token = createApprovalToken(gate);
        const nextGates: Record<GateKey, GateState> = {
            ...gates,
            [gate]: { status: 'approved', token },
        };
        setGates(nextGates);
        setOpenRejectGate(null);

        const summaryMap: Record<GateKey, { action: string; summary: string }> = {
            A: {
                action: 'Gate A · Otorisasi Berkas Banding PDF',
                summary: `Mengirim berkas klaim ${formatRp(selectedClaimTotal)} & notifikasi webhook Telegram.`,
            },
            B: {
                action: 'Gate B · Simpan Proteksi Margin & COD',
                summary: `Harga draft baru (${skus.map((s) => formatRp(s.draftPrice)).join(' & ')}) tersimpan di database.`,
            },
            C: {
                action: 'Gate C · Kunci & Ekspor CSV Coretax',
                summary: 'Rekonsiliasi PPh 22 PMK 37/2025 (selisih Rp412.500) dikunci & diekspor.',
            },
        };

        setAuditLogs((prev) => [
            {
                id: token,
                action: summaryMap[gate].action,
                token,
                time: currentWibTime(),
                summary: summaryMap[gate].summary,
            },
            ...prev,
        ]);

        if (gate === 'C') {
            downloadCoretaxCsv();
        }

        if (
            nextGates.A.status === 'approved' &&
            nextGates.B.status === 'approved' &&
            nextGates.C.status === 'approved'
        ) {
            setMode('completed');
        }
    };

    const submitGateRejection = (gate: GateKey) => {
        const reason = rejectInputs[gate].trim() || 'Minta penyesuaian parameter lebih konservatif';
        setGates((prev) => ({ ...prev, [gate]: { status: 'rejected', token: null } }));
        setOpenRejectGate(null);
        setRejectInputs((prev) => ({ ...prev, [gate]: '' }));

        let effect = 'Parameter draf diperbarui agen';
        if (gate === 'A') {
            setDisputes((prev) =>
                prev.map((d, idx) => (idx === prev.length - 1 ? { ...d, included: false } : d)),
            );
            effect = 'Order non-prioritas dikeluarkan dari batch klaim';
        } else if (gate === 'B') {
            setSkus((prev) =>
                prev.map((s) => ({
                    ...s,
                    draftPrice: Math.round((s.oldPrice * 1.05) / 500) * 500,
                })),
            );
            effect = 'Kenaikan harga dibatasi maks +5% dengan fokus Pause COD';
        } else {
            effect = 'Draf kertas kerja ditandai untuk verifikasi e-Bupot tambahan';
        }

        setReplanNotes((prev) => [
            { id: `${gate}-${prev.length + 1}`, gate, reason, effect },
            ...prev,
        ]);
    };

    return (
        <>
            <Head title="KawalCair — AI Agent Forensik Payout, Pajak PMK 37/2025 & Proteksi Margin" />

            <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                {/* Sticky Top Navigation */}
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-teal-700 via-teal-600 to-indigo-600 text-sm font-extrabold text-white shadow-sm">
                                KC
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-lg font-extrabold tracking-tight">KawalCair</h1>
                                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                                        Neuro-Symbolic AI Agent
                                    </span>
                                    <span className="hidden rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                                        Laravel Rust v{laravelVersion}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    “Setiap rupiah potongan diaudit agen, setiap keputusan uang dikunci manusia.”
                                </p>
                            </div>
                        </div>

                        {/* Demo State Switcher */}
                        <div
                            className="flex items-center gap-1 overflow-x-auto rounded-full border border-slate-200 bg-slate-100 p-1 text-xs dark:border-slate-800 dark:bg-slate-950"
                            role="tablist"
                            aria-label="Mode Simulasi Tampilan"
                        >
                            {(
                                [
                                    ['empty', '1. Awal (Upload)'],
                                    ['running', '2. Simulasi Agen'],
                                    ['hitl', '3. Gate HITL'],
                                    ['completed', '4. Selesai Audit'],
                                ] as const
                            ).map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => handleSwitchMode(key)}
                                    className={`cursor-pointer rounded-full px-3 py-1.5 font-semibold whitespace-nowrap transition ${
                                        mode === key
                                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 pb-14 sm:px-6">
                    {/* AREA 1: Command Center & Multi-Channel Settlement Ingestion */}
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-base font-bold">Pusat Komando Audit Multi-Marketplace</h2>
                                    <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
                                        {MERCHANT_INFO.name} · {MERCHANT_INFO.period}
                                    </span>
                                </div>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    Unggah CSV/XLSX settlement Shopee, TikTok Shop, Tokopedia &amp; e-Bupot Coretax, atau muat sampel 450 order.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFilesLoaded(true);
                                        setFiles(INITIAL_SAMPLE_FILES);
                                        if (mode === 'empty') startAgentSimulation();
                                    }}
                                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                                >
                                    Load Sample Settlement (3 Toko · 450 Order)
                                </button>
                                <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
                                    Pilih CSV/XLSX
                                    <input
                                        type="file"
                                        multiple
                                        accept=".csv,.xlsx,.xls"
                                        onChange={handleCustomFileUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
                            {/* Upload Status Box */}
                            <div
                                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 lg:col-span-5 ${
                                    filesLoaded
                                        ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                                        : 'border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-950'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="text-sm font-bold">
                                            {filesLoaded
                                                ? `${files.length} Berkas Settlement & Pajak Siap Diaudit`
                                                : 'Belum Ada Berkas Settlement Dimuat'}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            {filesLoaded
                                                ? 'Skema kolom lintas marketplace otomatis dipetakan ke tabel kanonik.'
                                                : 'Klik tombol Load Sample Settlement di atas untuk memulai simulasi.'}
                                        </p>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                                            filesLoaded
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                        }`}
                                    >
                                        {filesLoaded ? `${totalOrdersLoaded || 450} Order` : '0 Berkas'}
                                    </span>
                                </div>

                                {filesLoaded && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {files.map((file) => (
                                            <span
                                                key={file.name}
                                                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                            >
                                                <span className={`h-2 w-2 rounded-full ${file.dotColor}`} />
                                                <span>{file.name}</span>
                                                <span className="text-slate-400">({file.rows})</span>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Agent Natural Language Instruction Panel */}
                            <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-7 dark:border-slate-800 dark:bg-slate-950">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <label htmlFor="agent-prompt" className="text-xs font-bold">
                                        Instruksi Agen Tingkat Tinggi (Reasoning &amp; Task Decomposition)
                                    </label>
                                    <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
                                        Deterministic Rust Math · Anti-Halusinasi Rupiah
                                    </span>
                                </div>

                                <textarea
                                    id="agent-prompt"
                                    rows={2}
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                />

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        {PROMPT_PRESETS.map((preset) => (
                                            <button
                                                key={preset.label}
                                                type="button"
                                                onClick={() => setPrompt(preset.text)}
                                                className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={startAgentSimulation}
                                        className="cursor-pointer rounded-lg bg-linear-to-r from-teal-700 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105"
                                    >
                                        Jalankan Audit Agen
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* AREA 2: 4 Forensic KPI Cards */}
                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <article className="rounded-2xl border border-slate-200 border-t-4 border-t-rose-600 bg-white p-4 shadow-xs dark:border-slate-800 dark:border-t-rose-500 dark:bg-slate-900">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                                    Total Selisih Payout
                                </span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                        gates.A.status === 'approved'
                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                                    }`}
                                >
                                    {gates.A.status === 'approved' ? 'Banding Terkirim' : '3 Klaim < 48j SLA'}
                                </span>
                            </div>
                            <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                                {mode === 'empty' || (mode === 'running' && runningStep < 2)
                                    ? 'Rp0'
                                    : formatRp(selectedClaimTotal)}
                            </p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                14 transaksi bermasalah ({selectedDisputes.length} grup klaim aktif)
                            </p>
                        </article>

                        <article className="rounded-2xl border border-slate-200 border-t-4 border-t-indigo-600 bg-white p-4 shadow-xs dark:border-slate-800 dark:border-t-indigo-500 dark:bg-slate-900">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                                    Selisih Pajak PPh 22
                                </span>
                                <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                    PMK 37/2025 · 0,5%
                                </span>
                            </div>
                            <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                                {mode === 'empty' || (mode === 'running' && runningStep < 3)
                                    ? 'Rp0'
                                    : formatRp(TAX_AUDIT_SUMMARY.overDeductedDiff)}
                            </p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Lebih potong pada 38 order (voucher toko masuk DPP)
                            </p>
                        </article>

                        <article className="rounded-2xl border border-slate-200 border-t-4 border-t-amber-500 bg-white p-4 shadow-xs dark:border-slate-800 dark:border-t-amber-400 dark:bg-slate-900">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                                    Tracker Omzet Tahunan
                                </span>
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                    93,6% · Peringatan
                                </span>
                            </div>
                            <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                                {mode === 'empty' || (mode === 'running' && runningStep < 3) ? 'Rp0' : 'Rp468 jt'}{' '}
                                <span className="text-xs font-normal text-slate-500">/ Rp500 jt</span>
                            </p>
                            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div
                                    className="h-full rounded-full bg-linear-to-r from-emerald-500 via-amber-500 to-rose-500 transition-all duration-500"
                                    style={{
                                        width:
                                            mode === 'empty' || (mode === 'running' && runningStep < 3)
                                                ? '0%'
                                                : '93.6%',
                                    }}
                                />
                            </div>
                            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                                Sisa kuota bebas PPh 22 WP OP: Rp32,0 jt lintas 3 toko
                            </p>
                        </article>

                        <article className="rounded-2xl border border-slate-200 border-t-4 border-t-rose-500 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                                    SKU Rugi (Bleeding)
                                </span>
                                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                                    Retur COD 18%
                                </span>
                            </div>
                            <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                                {mode === 'empty' || (mode === 'running' && runningStep < 4) ? (
                                    '0 SKU'
                                ) : gates.B.status === 'approved' ? (
                                    <span className="text-emerald-600 dark:text-emerald-400">2 SKU (Aman)</span>
                                ) : (
                                    <span>
                                        2 SKU <span className="text-base text-rose-600">(-Rp1.320.000)</span>
                                    </span>
                                )}
                            </p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Omzet kotor Rp24,0 jt namun margin bersih negatif
                            </p>
                        </article>
                    </section>

                    {/* WORKSPACE SPLIT: Left (3 HITL Gates) + Right (Live Execution Trace & Audit Logs) */}
                    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                        {/* AREA 4: 3 Human-in-the-Loop Financial & Legal Gates */}
                        <div className="space-y-5 lg:col-span-7">
                            {/* GATE A */}
                            <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-bold">
                                                Gate A · Otorisasi Berkas Banding Klaim
                                            </h3>
                                            <GateBadge status={gates.A.status} />
                                        </div>
                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            Centang transaksi yang diajukan klaim. Agen menyusun bukti resi &amp; mutasi secara deterministik.
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-[11px] text-slate-500">Nilai Klaim Terpilih</span>
                                        <strong className="font-mono text-base text-teal-700 dark:text-teal-400">
                                            {formatRp(selectedClaimTotal)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="space-y-4 p-5">
                                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                                        <table className="w-full border-collapse text-xs">
                                            <thead>
                                                <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                                                    <th className="px-3 py-2.5">Ikut</th>
                                                    <th className="px-3 py-2.5">Order / Channel</th>
                                                    <th className="px-3 py-2.5">Temuan Forensik &amp; Bukti</th>
                                                    <th className="px-3 py-2.5">Sisa SLA</th>
                                                    <th className="px-3 py-2.5 text-right">Selisih</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {disputes.map((item) => (
                                                    <tr
                                                        key={item.id}
                                                        className={`border-b border-slate-100 last:border-none dark:border-slate-800 ${
                                                            item.included ? '' : 'line-through opacity-45'
                                                        }`}
                                                    >
                                                        <td className="px-3 py-2.5">
                                                            <input
                                                                type="checkbox"
                                                                checked={item.included}
                                                                disabled={gates.A.status === 'approved'}
                                                                onChange={() => toggleDisputeItem(item.id)}
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2.5">
                                                            <div className="font-mono font-bold">{item.orderCode}</div>
                                                            <div className="text-[11px] text-slate-500">
                                                                {item.channel}
                                                            </div>
                                                        </td>
                                                        <td className="px-3 py-2.5">
                                                            <div className="font-semibold">{item.issueType}</div>
                                                            <div className="text-[11px] text-slate-500">
                                                                {item.evidence}
                                                            </div>
                                                        </td>
                                                        <td className="px-3 py-2.5">
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${
                                                                    item.urgent
                                                                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                                                                        : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                                                }`}
                                                            >
                                                                {item.slaText}
                                                            </span>
                                                        </td>
                                                        <td className="px-3 py-2.5 text-right font-mono font-bold">
                                                            {formatRp(item.amount)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {openRejectGate === 'A' && (
                                        <RejectBox
                                            value={rejectInputs.A}
                                            placeholder="Contoh: Pisahkan klaim paket hilang TikTok karena sedang diproses kurir..."
                                            onChange={(val) => setRejectInputs((p) => ({ ...p, A: val }))}
                                            onSubmit={() => submitGateRejection('A')}
                                        />
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                                        <span className="font-mono text-slate-500">
                                            {gates.A.token
                                                ? `Token ${gates.A.token} tervalidasi`
                                                : 'Tool generate_and_dispatch_dispute() terkunci tanpa approval_token'}
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setShowPdfModal(true)}
                                                className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 font-bold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                                            >
                                                Pratinjau PDF
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenRejectGate(openRejectGate === 'A' ? null : 'A')
                                                }
                                                className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                type="button"
                                                disabled={
                                                    gates.A.status === 'approved' ||
                                                    selectedClaimTotal === 0 ||
                                                    mode === 'empty'
                                                }
                                                onClick={() => approveGate('A')}
                                                className="cursor-pointer rounded-lg bg-teal-700 px-3.5 py-1.5 font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {gates.A.status === 'approved'
                                                    ? 'Banding Terkirim'
                                                    : 'Approve & Kirim Banding'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* GATE B */}
                            <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-bold">
                                                Gate B · Proteksi Margin &amp; Mitigasi Retur COD
                                            </h3>
                                            <GateBadge status={gates.B.status} />
                                        </div>
                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            Sesuaikan harga jual baru atau aktifkan Pause COD pada zona retur &gt;15% sebelum disimpan.
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-[11px] text-slate-500">
                                            Proyeksi Pemulihan Laba
                                        </span>
                                        <strong className="font-mono text-base text-emerald-600 dark:text-emerald-400">
                                            {formatRp(projectedMonthlyGain, true)}/bln
                                        </strong>
                                    </div>
                                </div>

                                <div className="space-y-4 p-5">
                                    {skus.map((sku) => {
                                        const oldMetrics = computeSkuMetrics(sku, sku.oldPrice, false);
                                        const newMetrics = computeSkuMetrics(
                                            sku,
                                            sku.draftPrice,
                                            sku.pauseHighRiskCod,
                                        );

                                        return (
                                            <div
                                                key={sku.id}
                                                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-bold">
                                                            <span className="font-mono text-indigo-600 dark:text-indigo-400">
                                                                {sku.id}
                                                            </span>{' '}
                                                            · {sku.name}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {sku.channel} · {sku.monthlyUnits} pcs/bln · HPP{' '}
                                                            {formatRp(sku.hpp)} · Potongan Platform+Afiliasi{' '}
                                                            {Math.round(sku.feeRate * 100)}%
                                                        </p>
                                                    </div>
                                                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-mono text-xs font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                                                        Lama: {formatRp(oldMetrics.monthlyProfit)}/bln (
                                                        {oldMetrics.marginPct}%)
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
                                                    <div>
                                                        <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                                                            Harga Lama → Baru (Rp)
                                                        </span>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono text-xs text-slate-400 line-through">
                                                                {formatRp(sku.oldPrice)}
                                                            </span>
                                                            <input
                                                                type="number"
                                                                step={500}
                                                                min={50000}
                                                                disabled={gates.B.status === 'approved'}
                                                                value={sku.draftPrice}
                                                                onChange={(e) =>
                                                                    updateSkuPrice(sku.id, e.target.value)
                                                                }
                                                                className="w-full rounded-md border border-slate-300 px-2 py-1 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                                                            Zona Retur Tinggi (&gt;15%)
                                                        </span>
                                                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                                                            <input
                                                                type="checkbox"
                                                                disabled={gates.B.status === 'approved'}
                                                                checked={sku.pauseHighRiskCod}
                                                                onChange={() => toggleSkuCodPause(sku.id)}
                                                            />
                                                            <span>Pause COD Luar Jawa</span>
                                                        </label>
                                                    </div>

                                                    <div>
                                                        <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                                                            Proyeksi Margin Baru
                                                        </span>
                                                        <div
                                                            className={`font-mono text-sm font-extrabold ${
                                                                newMetrics.monthlyProfit >= 0
                                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                                    : 'text-rose-600 dark:text-rose-400'
                                                            }`}
                                                        >
                                                            {formatRp(newMetrics.monthlyProfit, true)}/bln (
                                                            {newMetrics.marginPct}%)
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {openRejectGate === 'B' && (
                                        <RejectBox
                                            value={rejectInputs.B}
                                            placeholder="Contoh: Batasi kenaikan harga maksimal 5% agar konversi live tidak turun..."
                                            onChange={(val) => setRejectInputs((p) => ({ ...p, B: val }))}
                                            onSubmit={() => submitGateRejection('B')}
                                        />
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                                        <span className="font-mono text-slate-500">
                                            {gates.B.token
                                                ? `Token ${gates.B.token} tersimpan`
                                                : 'Draft harga & aturan COD menunggu otorisasi pemilik'}
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                disabled={gates.B.status === 'approved'}
                                                onClick={resetSkuRecommendations}
                                                className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 font-bold hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                                            >
                                                Reset
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenRejectGate(openRejectGate === 'B' ? null : 'B')
                                                }
                                                className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                type="button"
                                                disabled={gates.B.status === 'approved' || mode === 'empty'}
                                                onClick={() => approveGate('B')}
                                                className="cursor-pointer rounded-lg bg-teal-700 px-3.5 py-1.5 font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {gates.B.status === 'approved'
                                                    ? 'Proteksi Margin Aktif'
                                                    : 'Approve Proteksi Margin'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* GATE C */}
                            <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-bold">
                                                Gate C · Kunci Rekonsiliasi Pajak Coretax (PMK 37/2025)
                                            </h3>
                                            <GateBadge status={gates.C.status} />
                                        </div>
                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            Audit deterministik PPh 22 (0,5% efektif 1 Okt 2026): mengeluarkan voucher toko dari DPP.
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                        {TAX_AUDIT_SUMMARY.affectedOrders} Order Terdampak
                                    </span>
                                </div>

                                <div className="space-y-4 p-5">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                                            <p className="text-xs text-slate-500">Dipotong Platform (e-Bupot)</p>
                                            <p className="mt-1 font-mono text-lg font-extrabold">
                                                {formatRp(TAX_AUDIT_SUMMARY.pphDeductedByPlatform)}
                                            </p>
                                            <span className="text-[11px] text-slate-400">
                                                DPP Bruto: {formatRp(TAX_AUDIT_SUMMARY.grossDppReportedByPlatform)}
                                            </span>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                                            <p className="text-xs text-slate-500">Seharusnya (DPP Neto)</p>
                                            <p className="mt-1 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                                                {formatRp(TAX_AUDIT_SUMMARY.pphExpectedDeterministic)}
                                            </p>
                                            <span className="text-[11px] text-slate-400">
                                                DPP Neto: {formatRp(TAX_AUDIT_SUMMARY.correctNetDpp)}
                                            </span>
                                        </div>
                                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                                            <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                                                Selisih Lebih Potong
                                            </p>
                                            <p className="mt-1 font-mono text-lg font-extrabold text-indigo-700 dark:text-indigo-300">
                                                {formatRp(TAX_AUDIT_SUMMARY.overDeductedDiff)}
                                            </p>
                                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                                Siap ekspor ke CSV Coretax
                                            </span>
                                        </div>
                                    </div>

                                    <div className="rounded-lg border-l-4 border-l-indigo-600 bg-slate-100 p-3 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                                        <strong>Catatan Kepatuhan WP OP:</strong> Akumulasi omzet lintas 3 toko saat ini{' '}
                                        <strong>Rp468.000.000 (93,6%)</strong> mendekati ambang bebas PPh 22 Rp500 juta/tahun.{' '}
                                        <em>
                                            Membantu rekonsiliasi internal Coretax, bukan pengganti konsultan pajak resmi.
                                        </em>
                                    </div>

                                    {openRejectGate === 'C' && (
                                        <RejectBox
                                            value={rejectInputs.C}
                                            placeholder="Contoh: Sertakan bukti potong masa pajak sebelumnya untuk kompensasi..."
                                            onChange={(val) => setRejectInputs((p) => ({ ...p, C: val }))}
                                            onSubmit={() => submitGateRejection('C')}
                                        />
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                                        <span className="font-mono text-slate-500">
                                            {gates.C.token
                                                ? `Token ${gates.C.token} terkunci`
                                                : 'Ekspor CSV Coretax membutuhkan persetujuan'}
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenRejectGate(openRejectGate === 'C' ? null : 'C')
                                                }
                                                className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                type="button"
                                                disabled={mode === 'empty'}
                                                onClick={() => approveGate('C')}
                                                className="cursor-pointer rounded-lg bg-teal-700 px-3.5 py-1.5 font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {gates.C.status === 'approved'
                                                    ? 'Unduh Ulang CSV Coretax'
                                                    : 'Approve & Ekspor CSV Coretax'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* AREA 3: Right Sticky Live Execution Trace & Immutable Audit Logs */}
                        <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-5">
                            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-md">
                                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`h-2.5 w-2.5 rounded-full ${
                                                mode === 'running'
                                                    ? 'animate-pulse bg-sky-400'
                                                    : allGatesApproved
                                                      ? 'bg-emerald-400'
                                                      : 'bg-amber-400'
                                            }`}
                                        />
                                        <h3 className="text-sm font-bold">Live Agent Execution Trace</h3>
                                    </div>
                                    <span
                                        className={`font-mono text-xs font-bold ${
                                            mode === 'running'
                                                ? 'text-sky-400'
                                                : allGatesApproved
                                                  ? 'text-emerald-400'
                                                  : 'text-amber-400'
                                        }`}
                                    >
                                        {mode === 'empty'
                                            ? 'IDLE_READY'
                                            : mode === 'running'
                                              ? 'RUNNING_TOOLS'
                                              : allGatesApproved
                                                ? 'COMPLETED_VERIFIED'
                                                : 'AWAITING_APPROVAL'}
                                    </span>
                                </div>

                                <div className="space-y-3 p-4 text-xs">
                                    <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                        Tahap 1 · Otonom (Read &amp; Deterministic Compute)
                                    </div>

                                    <div className="space-y-2">
                                        {AUTONOMOUS_TOOLS.map((tool, idx) => {
                                            const isDone =
                                                mode === 'hitl' ||
                                                mode === 'completed' ||
                                                (mode === 'running' && idx < runningStep);
                                            const isRunning = mode === 'running' && idx === runningStep;

                                            return (
                                                <div
                                                    key={tool.fn}
                                                    className={`flex items-start gap-2.5 rounded-xl border p-2.5 ${
                                                        isDone
                                                            ? 'border-emerald-500/30 bg-emerald-500/10'
                                                            : isRunning
                                                              ? 'border-sky-500/50 bg-sky-500/15'
                                                              : 'border-slate-800 bg-slate-900/70'
                                                    }`}
                                                >
                                                    <span
                                                        className={`font-mono font-bold ${
                                                            isDone
                                                                ? 'text-emerald-400'
                                                                : isRunning
                                                                  ? 'text-sky-400'
                                                                  : 'text-slate-500'
                                                        }`}
                                                    >
                                                        {isDone ? '[✓]' : isRunning ? '[↻]' : '[·]'}
                                                    </span>
                                                    <div>
                                                        <div className="font-mono font-bold text-white">
                                                            {tool.fn}
                                                        </div>
                                                        <div className="mt-0.5 text-slate-400">
                                                            {mode === 'empty'
                                                                ? 'Menunggu instruksi audit...'
                                                                : isRunning
                                                                  ? 'Mengeksekusi kalkulasi deterministik...'
                                                                  : tool.detail}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div
                                        className={`rounded-xl border p-3 ${
                                            allGatesApproved
                                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                                                : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                                        }`}
                                    >
                                        {allGatesApproved ? (
                                            <span>
                                                <strong>✓ Seluruh Gate Terotorisasi:</strong> Backend memvalidasi 3{' '}
                                                <code>approval_token</code> dan menuntaskan eksekusi.
                                            </span>
                                        ) : (
                                            <span>
                                                <strong>⏸ HITL Gatekeeper Aktif:</strong> Eksekusi berhenti di{' '}
                                                <code>AWAITING_APPROVAL</code> menunggu keputusan manusia.
                                            </span>
                                        )}
                                    </div>

                                    <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                        Tahap 2 · Terkunci HITL (Write, File &amp; Webhook)
                                    </div>

                                    <div className="space-y-2">
                                        <div
                                            className={`flex items-start gap-2.5 rounded-xl border p-2.5 ${
                                                gates.A.status === 'approved'
                                                    ? 'border-emerald-500/30 bg-emerald-500/10'
                                                    : 'border-amber-500/30 bg-amber-500/10'
                                            }`}
                                        >
                                            <span
                                                className={`font-mono font-bold ${
                                                    gates.A.status === 'approved'
                                                        ? 'text-emerald-400'
                                                        : 'text-amber-400'
                                                }`}
                                            >
                                                {gates.A.status === 'approved' ? '[✓]' : '[🔒]'}
                                            </span>
                                            <div>
                                                <div className="font-mono font-bold text-white">
                                                    generate_and_dispatch_dispute()
                                                </div>
                                                <div className="mt-0.5 text-slate-400">
                                                    {gates.A.status === 'approved'
                                                        ? `Berkas Banding PDF (${formatRp(selectedClaimTotal)}) & Telegram terkirim`
                                                        : 'Terkunci — membutuhkan approval_token Gate A'}
                                                </div>
                                            </div>
                                        </div>

                                        <div
                                            className={`flex items-start gap-2.5 rounded-xl border p-2.5 ${
                                                gates.B.status === 'approved' && gates.C.status === 'approved'
                                                    ? 'border-emerald-500/30 bg-emerald-500/10'
                                                    : 'border-amber-500/30 bg-amber-500/10'
                                            }`}
                                        >
                                            <span
                                                className={`font-mono font-bold ${
                                                    gates.B.status === 'approved' && gates.C.status === 'approved'
                                                        ? 'text-emerald-400'
                                                        : 'text-amber-400'
                                                }`}
                                            >
                                                {gates.B.status === 'approved' && gates.C.status === 'approved'
                                                    ? '[✓]'
                                                    : '[🔒]'}
                                            </span>
                                            <div>
                                                <div className="font-mono font-bold text-white">
                                                    apply_margin_and_tax_actions()
                                                </div>
                                                <div className="mt-0.5 text-slate-400">
                                                    {gates.B.status === 'approved' && gates.C.status === 'approved'
                                                        ? 'Draft harga/COD diperbarui, CSV Coretax diekspor & audit_logs dikunci'
                                                        : 'Terkunci — membutuhkan approval_token Gate B & Gate C'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {replanNotes.length > 0 && (
                                        <div className="space-y-2 pt-1">
                                            <div className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
                                                Jejak Adaptive Re-Planning
                                            </div>
                                            {replanNotes.map((note) => (
                                                <div
                                                    key={note.id}
                                                    className="rounded-xl border border-sky-500/40 bg-sky-500/10 p-2.5"
                                                >
                                                    <div className="font-mono font-bold text-sky-300">
                                                        agent_replan(Gate_{note.gate})
                                                    </div>
                                                    <div className="mt-0.5 text-slate-300">
                                                        “{note.reason}” → {note.effect}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Immutable Audit Logs */}
                            <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                                    <div>
                                        <h3 className="text-sm font-bold">Immutable Audit Logs</h3>
                                        <p className="text-xs text-slate-500">
                                            Jejak otorisasi manusia &amp; token eksekusi backend
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                        {auditLogs.length} Log
                                    </span>
                                </div>

                                <div className="space-y-2.5 p-4 text-xs">
                                    {auditLogs.length === 0 ? (
                                        <p className="py-3 text-center text-slate-500">
                                            Belum ada aksi finansial yang dieksekusi. Klik <strong>Approve</strong> pada salah satu Gate HITL.
                                        </p>
                                    ) : (
                                        auditLogs.map((log) => (
                                            <div
                                                key={log.id}
                                                className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
                                            >
                                                <div className="flex items-center justify-between gap-2 font-bold">
                                                    <span>{log.action}</span>
                                                    <span className="font-mono text-[11px] text-slate-500">
                                                        {log.time}
                                                    </span>
                                                </div>
                                                <div className="mt-1 font-mono text-teal-700 dark:text-teal-400">
                                                    token: {log.token}
                                                </div>
                                                <div className="mt-1 text-slate-600 dark:text-slate-400">
                                                    {log.summary}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </section>
                        </aside>
                    </div>
                </main>

                {/* PDF Dispute Pack Preview Modal */}
                {showPdfModal && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                                <div>
                                    <h3 className="text-sm font-bold">
                                        Pratinjau Berkas Banding Klaim (PDF Dispute Pack)
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Siap diunggah ke Pusat Resolusi Shopee, TikTok Shop &amp; Tokopedia
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPdfModal(false)}
                                    className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold dark:border-slate-700"
                                >
                                    Tutup
                                </button>
                            </div>

                            <div className="space-y-4 p-5 text-xs">
                                <div className="flex flex-wrap justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                                    <div>
                                        <p className="font-bold">BERKAS BANDING KLAIM PENCAIRAN MARKETPLACE</p>
                                        <p className="text-slate-500">
                                            Merchant: {MERCHANT_INFO.name} · Periode: {MERCHANT_INFO.period}
                                        </p>
                                    </div>
                                    <div className="text-right font-mono">
                                        <div>ID: DSP-202612-KC01</div>
                                        <div className="font-bold text-teal-700 dark:text-teal-400">
                                            Total: {formatRp(selectedClaimTotal)}
                                        </div>
                                    </div>
                                </div>

                                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                                    <table className="w-full border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-800 dark:bg-slate-950">
                                                <th className="px-3 py-2">Order</th>
                                                <th className="px-3 py-2">Channel</th>
                                                <th className="px-3 py-2">Temuan &amp; Bukti</th>
                                                <th className="px-3 py-2 text-right">Klaim</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedDisputes.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    className="border-b border-slate-100 last:border-none dark:border-slate-800"
                                                >
                                                    <td className="px-3 py-2 font-mono">{item.orderCode}</td>
                                                    <td className="px-3 py-2">{item.channel}</td>
                                                    <td className="px-3 py-2">
                                                        <strong>{item.issueType}</strong>
                                                        <div className="text-slate-500">{item.evidence}</div>
                                                    </td>
                                                    <td className="px-3 py-2 text-right font-mono font-bold">
                                                        {formatRp(item.amount)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="cursor-pointer rounded-lg bg-teal-700 px-3.5 py-1.5 font-bold text-white hover:bg-teal-800"
                                    >
                                        Cetak / Simpan PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

function GateBadge({ status }: { status: GateStatus }) {
    if (status === 'approved') {
        return (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                APPROVED
            </span>
        );
    }

    if (status === 'rejected') {
        return (
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                REJECTED · RE-PLAN
            </span>
        );
    }

    return (
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
            AWAITING_APPROVAL
        </span>
    );
}

function RejectBox({
    value,
    placeholder,
    onChange,
    onSubmit,
}: {
    value: string;
    placeholder: string;
    onChange: (val: string) => void;
    onSubmit: () => void;
}) {
    return (
        <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs dark:border-rose-500/30 dark:bg-rose-500/10">
            <p className="font-bold text-rose-700 dark:text-rose-300">
                Alasan Penolakan / Instruksi Koreksi ke Agen (Memicu Re-Planning):
            </p>
            <div className="flex flex-wrap gap-2">
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="grow rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs dark:border-rose-500/40 dark:bg-slate-900"
                />
                <button
                    type="button"
                    onClick={onSubmit}
                    className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-700"
                >
                    Kirim &amp; Re-Plan
                </button>
            </div>
        </div>
    );
}
