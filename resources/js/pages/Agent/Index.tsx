import { Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { AGENT_PRESETS, AGENT_STEPS } from '../../data/kawalcairStatic';
import { AppShell } from '../../layouts/AppShell';

interface RunStep {
    id: number;
    step_order: number;
    tool_name: string;
    status: string;
    summary: string;
    latency_ms: number;
    time: string;
}

interface LatestRun {
    id: number;
    run_code: string;
    goal_prompt: string;
    engine_mode: 'gemini_live' | 'deterministic_fallback';
    status: string;
    orders_audited: number;
    summary_json: string;
    trace_sha256: string;
    short_hash: string;
}

interface AgentProps {
    latestRun: LatestRun | null;
    steps: RunStep[];
    aiEngineMode: 'gemini_live' | 'deterministic_fallback';
    canRunAgent: boolean;
}

export default function AgentIndex({ latestRun, steps, aiEngineMode, canRunAgent }: AgentProps) {
    const form = useForm({
        goal:
            latestRun?.goal_prompt ??
            'Periksa 450 order Shopee, TikTok Shop, dan Tokopedia periode 1–24 Des 2026. Tandai selisih fee > Rp 500, cek PMK 37/2025, dan jeda di 3 Gerbang HITL.',
        lock_ledger_only: true,
    });

    const handleRun = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/agent/runs', { preserveScroll: true });
    };

    const statusLabel =
        latestRun?.status === 'completed'
            ? 'Semua Gerbang Selesai'
            : latestRun?.status === 'awaiting_approval'
              ? 'Menunggu Gerbang HITL'
              : 'Siap Dijalankan';

    return (
        <AppShell activeNav="agent" breadcrumb="Agent Command">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary leading-tight">
                        Pusat Kendali <span className="text-light-secondary">Agen Otonom</span>
                    </h1>
                    <p className="font-body text-body-md text-light-on-surface-muted mt-1">
                        Orkestrasi audit pencairan, verifikasi PMK 37/2025, dan jejak 6 tool calling deterministik.
                    </p>
                </div>
                <span
                    className={
                        aiEngineMode === 'gemini_live'
                            ? 'tag-healthy px-3 py-1 rounded-full font-mono text-mono-sm text-light-on-healthy-soft w-fit'
                            : 'optical-well px-3 py-1 rounded-full font-mono text-mono-sm text-light-secondary w-fit'
                    }
                >
                    {aiEngineMode === 'gemini_live'
                        ? 'Gemini API Live Active'
                        : 'Fallback Deterministik (Set GEMINI_API_KEY untuk Live LLM)'}
                </span>
            </div>

            {/* Stepper */}
            <section aria-label="Alur Eksekusi Agen" className="credix-card rounded-[24px] px-6 py-4">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 divide-y md:divide-y-0 md:divide-x divide-light-primary/10">
                    {AGENT_STEPS.map((item, idx) => {
                        const paddingClass =
                            idx === 0
                                ? 'flex items-center gap-2.5 md:pr-3'
                                : idx === AGENT_STEPS.length - 1
                                  ? 'flex items-center gap-2.5 md:pl-3 pt-2 md:pt-0'
                                  : 'flex items-center gap-2.5 md:px-3 pt-2 md:pt-0';

                        return (
                            <div key={item.step} className={paddingClass}>
                                <span
                                    className={
                                        item.tone === 'healthy'
                                            ? 'font-mono text-mono-sm text-light-on-healthy-soft font-bold'
                                            : 'font-mono text-mono-sm text-light-on-warning-soft font-bold'
                                    }
                                >
                                    {item.step}
                                </span>
                                <span className="font-label text-label-sm font-semibold text-light-primary">
                                    {item.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Goal Composer + Live Trace */}
            <section className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-stretch">
                <form
                    onSubmit={handleRun}
                    className="lg:col-span-5 credix-card rounded-[24px] p-6 flex flex-col justify-between gap-4"
                >
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between border-b border-light-primary/10 pb-3">
                            <h2 className="font-title text-headline-md font-semibold text-light-primary">
                                Komposer Tujuan Agen
                            </h2>
                            <span className="tag-healthy px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft">
                                6 Tools
                            </span>
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="font-label text-label-sm text-light-on-surface-muted">
                                Preset Audit Cepat
                            </span>
                            <div className="flex flex-col gap-2">
                                {AGENT_PRESETS.map((preset) => (
                                    <button
                                        key={preset}
                                        type="button"
                                        onClick={() =>
                                            form.setData(
                                                'goal',
                                                `${preset} · verifikasi deterministik dan jeda di 3 Gerbang HITL.`,
                                            )
                                        }
                                        className="optical-well rounded-lg px-3.5 py-2.5 text-left font-body text-body-sm text-light-on-surface hover:border-light-secondary transition-colors"
                                    >
                                        {preset}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="agent-goal"
                                className="font-label text-label-sm text-light-on-surface-muted"
                            >
                                Instruksi Spesifik
                            </label>
                            <textarea
                                id="agent-goal"
                                rows={3}
                                value={form.data.goal}
                                onChange={(event) => form.setData('goal', event.target.value)}
                                className="optical-well w-full rounded-lg px-3.5 py-2.5 font-body text-body-sm text-light-on-surface focus:outline-none focus:ring-1 focus:ring-light-secondary"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 pt-2 border-t border-light-primary/10">
                        {!canRunAgent && (
                            <p className="tag-warning px-3 py-1.5 rounded-lg font-body text-[12px] text-light-on-warning-soft">
                                Peran Anda tidak diizinkan memicu eksekusi Agen AI (khusus Owner / Admin Keuangan).
                            </p>
                        )}
                        <label className="flex items-center gap-2.5 font-body text-body-sm text-light-on-surface-muted cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.data.lock_ledger_only}
                                onChange={(event) => form.setData('lock_ledger_only', event.target.checked)}
                                className="rounded border-light-primary/30 text-light-primary"
                            />
                            <span>Kunci angka hanya dari ledger deterministik (0% halusinasi)</span>
                        </label>
                        <button
                            type="submit"
                            id="run-agent-btn"
                            disabled={!canRunAgent || form.processing}
                            className="credix-btn-purple w-full h-[46px]"
                        >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                play_circle
                            </span>
                            <span>{form.processing ? 'Mengeksekusi 4 Tools...' : 'Jalankan Alur Agen'}</span>
                        </button>
                    </div>
                </form>

                <div className="lg:col-span-7 credix-card rounded-[24px] p-6 flex flex-col justify-between gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-primary/10 pb-2.5">
                        <h2 className="font-title text-headline-md font-semibold text-light-primary">
                            Aliran Eksekusi Nyata ({latestRun?.run_code ?? 'Belum ada run'})
                        </h2>
                        <div className="flex items-center gap-2">
                            <span
                                className={
                                    latestRun?.status === 'completed'
                                        ? 'tag-healthy px-2.5 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft'
                                        : 'tag-warning px-2.5 py-0.5 rounded-full font-mono text-mono-sm text-light-on-warning-soft'
                                }
                            >
                                {statusLabel}
                            </span>
                            <Link
                                href="/approvals"
                                className="optical-well px-2.5 py-0.5 rounded-full font-label text-[12px] font-semibold text-light-primary"
                            >
                                Review HITL →
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col divide-y divide-light-primary/10 font-mono text-mono-sm">
                        {steps.length === 0 ? (
                            <p className="py-6 text-center text-light-on-surface-muted">
                                Klik “Jalankan Alur Agen” untuk mulai mengaudit data transaksi di basis data.
                            </p>
                        ) : (
                            steps.map((entry) => (
                                <div key={entry.id} className="py-2 flex items-start justify-between gap-3">
                                    <span className="text-light-secondary shrink-0">
                                        [{entry.time || `0${entry.step_order}`}]
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <span className="font-semibold text-light-primary">{entry.tool_name}</span>{' '}
                                        <span className="text-light-on-surface-muted">
                                            · {entry.summary} ({entry.latency_ms}ms)
                                        </span>
                                    </div>
                                    <span
                                        className={
                                            entry.status === 'ok'
                                                ? 'text-light-on-healthy-soft shrink-0 uppercase'
                                                : 'text-light-on-warning-soft shrink-0 uppercase'
                                        }
                                    >
                                        {entry.status}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="bg-brand-pine text-brand-alabaster rounded-[20px] p-5 border border-brand-sand/15 font-mono text-mono-sm overflow-x-auto">
                        <div className="flex items-center justify-between text-brand-purple-soft border-b border-brand-sand/15 pb-2.5 mb-3">
                            <span>deterministic_trace.json</span>
                            <span title={latestRun?.trace_sha256 ?? ''}>SHA-256: {latestRun?.short_hash ?? '-'}</span>
                        </div>
                        <pre className="leading-relaxed text-brand-sand/92">{latestRun?.summary_json ?? '{}'}</pre>
                    </div>
                </div>
            </section>
        </AppShell>
    );
}
