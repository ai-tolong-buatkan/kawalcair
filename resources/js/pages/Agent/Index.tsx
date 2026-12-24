import { useState } from 'react';

import { AGENT_PRESETS, AGENT_SSE_LOGS, AGENT_STEPS, AGENT_TRACE_JSON } from '../../data/kawalcairStatic';
import { AppShell } from '../../layouts/AppShell';

export default function AgentIndex() {
    const [goal, setGoal] = useState(
        'Periksa 450 order Shopee, TikTok Shop, dan Tokopedia periode 1–24 Des 2026. Tandai selisih fee > Rp 2.500 dan hentikan eksekusi di Gerbang HITL sebelum mengajukan klaim.',
    );
    const [lockLedgerOnly, setLockLedgerOnly] = useState(true);
    const [isRunning, setIsRunning] = useState(false);

    return (
        <AppShell activeNav="agent" breadcrumb="Agent Command">
            {/* Editorial Title */}
            <div>
                <h1 className="font-display text-display-lg-mobile xl:text-display-lg text-light-primary dark:text-dark-primary leading-tight">
                    Pusat Kendali <em className="italic text-light-secondary dark:text-dark-secondary">Agen Otonom</em>
                </h1>
                <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted mt-1">
                    Orkestrasi audit pencairan, verifikasi PMK 37/2025, dan pelacakan alasan deterministik secara
                    real-time.
                </p>
            </div>

            {/* Horizontal Hairline Stepper */}
            <section aria-label="Alur Eksekusi Agen" className="optical-glass rounded-xl px-5 py-3">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 divide-y md:divide-y-0 md:divide-x divide-light-primary/10 dark:divide-dark-primary/15">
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
                                            ? 'font-mono text-mono-sm text-light-on-healthy-soft dark:text-dark-healthy font-bold'
                                            : 'font-mono text-mono-sm text-light-on-warning-soft dark:text-dark-warning font-bold'
                                    }
                                >
                                    {item.step}
                                </span>
                                <span
                                    className={
                                        item.tone === 'healthy'
                                            ? 'font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary'
                                            : 'font-label text-label-sm font-semibold text-light-secondary dark:text-dark-secondary'
                                    }
                                >
                                    {item.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 42/58 Split: Goal Composer + Live SSE Stream & Obsidian JSON */}
            <section className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-stretch">
                {/* Left 5 cols: Goal Composer */}
                <div className="lg:col-span-5 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-3">
                            <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                                Komposer Tujuan Agen
                            </h2>
                            <span className="tag-healthy px-2 py-0.5 rounded-full font-mono text-mono-sm text-light-on-healthy-soft dark:text-dark-healthy">
                                Deterministik
                            </span>
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                Preset Audit Cepat
                            </span>
                            <div className="flex flex-col gap-2">
                                {AGENT_PRESETS.map((preset, index) => (
                                    <button
                                        key={preset}
                                        type="button"
                                        onClick={() =>
                                            setGoal(`${preset} — verifikasi deterministik dan jeda di Gerbang HITL.`)
                                        }
                                        className={
                                            index === 0
                                                ? 'optical-well rounded-lg px-3.5 py-2.5 text-left font-body text-body-sm text-light-primary dark:text-dark-primary hover:border-light-secondary transition-colors'
                                                : 'optical-well rounded-lg px-3.5 py-2.5 text-left font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-primary transition-colors'
                                        }
                                    >
                                        {preset}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="agent-goal"
                                className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted"
                            >
                                Instruksi Spesifik
                            </label>
                            <textarea
                                id="agent-goal"
                                rows={3}
                                value={goal}
                                onChange={(event) => setGoal(event.target.value)}
                                className="optical-well w-full rounded-lg px-3.5 py-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-1 focus:ring-light-secondary"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 pt-2 border-t border-light-primary/10 dark:border-dark-primary/15">
                        <label className="flex items-center gap-2.5 font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted cursor-pointer">
                            <input
                                type="checkbox"
                                checked={lockLedgerOnly}
                                onChange={(event) => setLockLedgerOnly(event.target.checked)}
                                className="rounded border-light-primary/30 text-light-primary focus:ring-light-secondary"
                            />
                            <span>Kunci angka hanya dari ledger terverifikasi (0% halusinasi)</span>
                        </label>
                        <button
                            type="button"
                            id="run-agent-btn"
                            onClick={() => setIsRunning((prev) => !prev)}
                            className="btn-arch-primary w-full py-2.5 px-4 rounded-lg font-label text-label-lg font-medium inline-flex items-center justify-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                play_circle
                            </span>
                            <span>{isRunning ? 'Menunggu Otorisasi HITL...' : 'Jalankan Alur Agen'}</span>
                        </button>
                    </div>
                </div>

                {/* Right 7 cols: Live SSE Stream + Obsidian-Navy JSON Trace */}
                <div className="lg:col-span-7 optical-glass rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-2.5">
                        <h2 className="font-title text-headline-md font-semibold text-light-primary dark:text-dark-primary">
                            Aliran Eksekusi Langsung (SSE)
                        </h2>
                        <span className="tag-warning px-2.5 py-0.5 rounded-full font-mono text-mono-sm text-light-on-warning-soft dark:text-dark-warning">
                            Menunggu Gerbang HITL
                        </span>
                    </div>

                    <div className="flex flex-col divide-y divide-light-primary/10 dark:divide-dark-primary/15 font-mono text-mono-sm">
                        {AGENT_SSE_LOGS.map((entry) => (
                            <div key={entry.time} className="py-2 flex items-start justify-between gap-3">
                                <span className="text-light-secondary dark:text-dark-secondary shrink-0">
                                    {entry.time}
                                </span>
                                <span className="flex-1 text-light-on-surface dark:text-dark-on-surface">
                                    {entry.message}
                                </span>
                                <span
                                    className={
                                        entry.tone === 'healthy'
                                            ? 'text-light-on-healthy-soft dark:text-dark-healthy shrink-0'
                                            : 'text-light-on-warning-soft dark:text-dark-warning shrink-0'
                                    }
                                >
                                    {entry.status}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Obsidian-Navy JSON Trace Sheet */}
                    <div className="bg-dark-surface text-brand-beige rounded-lg p-4 border border-brand-beige/15 font-mono text-mono-sm overflow-x-auto">
                        <div className="flex items-center justify-between text-brand-sky/80 border-b border-brand-beige/10 pb-2 mb-2.5">
                            <span>deterministic_trace.json</span>
                            <span>SHA-256: 8f4c...e91a</span>
                        </div>
                        <pre className="leading-relaxed text-brand-beige/90">{AGENT_TRACE_JSON}</pre>
                    </div>
                </div>
            </section>
        </AppShell>
    );
}
