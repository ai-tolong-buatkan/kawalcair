import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

import { KawalCairLogo } from '../components/KawalCairLogo';

export type NavKey = 'dashboard' | 'ingest' | 'agent' | 'approvals' | 'analytics' | 'audit';

interface SharedUser {
    id: number;
    name: string;
    email: string;
    role: 'owner' | 'finance_admin' | 'warehouse_admin' | 'accountant';
    entity_name: string;
    npwp16: string;
    tax_status: string;
    is_sandbox: boolean;
}

interface PendingGatePreview {
    id: number;
    gate_code: string;
    title: string;
    detail: string;
    sla: string;
}

export interface SharedPageProps {
    [key: string]: unknown;
    name?: string;
    auth?: { user?: SharedUser | null };
    pendingGatesCount?: number;
    pendingGatesPreview?: PendingGatePreview[];
    storeCount?: number;
    aiEngineMode?: 'gemini_live' | 'deterministic_fallback';
    aiModelName?: string;
    status?: string | null;
}

interface AppShellProps {
    activeNav: NavKey;
    breadcrumb: string;
    showNotifications?: boolean;
    pendingCount?: number;
    children: ReactNode;
}

const ROLE_OPTIONS = [
    { value: 'owner', label: 'Owner · Akses Penuh' },
    { value: 'finance_admin', label: 'Admin Keuangan' },
    { value: 'warehouse_admin', label: 'Admin Gudang' },
    { value: 'accountant', label: 'Akuntan Eksternal' },
] as const;

const NAV_GROUPS: {
    label: string;
    items: { key: NavKey; href: string; icon: string; label: string }[];
}[] = [
    {
        label: 'Operasional',
        items: [
            { key: 'dashboard', href: '/dashboard', icon: 'space_dashboard', label: 'Dashboard' },
            { key: 'ingest', href: '/ingest', icon: 'inventory_2', label: 'Impor & Vault' },
            { key: 'agent', href: '/agent', icon: 'terminal', label: 'Agent Command' },
            { key: 'approvals', href: '/approvals', icon: 'verified_user', label: 'Approval Inbox' },
        ],
    },
    {
        label: 'Kepatuhan',
        items: [
            { key: 'analytics', href: '/analytics', icon: 'analytics', label: 'Margin & COD Lab' },
            { key: 'audit', href: '/audit', icon: 'history_edu', label: 'Audit & Arsip' },
        ],
    },
];

function initialsOf(name?: string): string {
    if (!name) {
        return 'KC';
    }
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
}

export function AppShell({ activeNav, breadcrumb, showNotifications = false, pendingCount, children }: AppShellProps) {
    const page = usePage<SharedPageProps>();
    const user = page.props.auth?.user ?? null;
    const badgeCount = pendingCount ?? page.props.pendingGatesCount ?? 0;
    const previewQueue = page.props.pendingGatesPreview ?? [];
    const storeCount = page.props.storeCount ?? 0;
    const engineMode = page.props.aiEngineMode ?? 'deterministic_fallback';
    const flashToast = typeof page.flash?.toast === 'string' ? page.flash.toast : null;

    const [resetting, setResetting] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [dismissedToast, setDismissedToast] = useState<string | null>(null);

    useEffect(() => {
        if (!mobileMenuOpen && !notifOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
                setNotifOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileMenuOpen, notifOpen]);

    const handleRoleChange = (nextRole: string) => {
        router.patch('/sandbox/role', { role: nextRole }, { preserveScroll: true });
    };

    const handleResetSandbox = () => {
        setResetting(true);
        router.post(
            '/sandbox/reset',
            {},
            {
                preserveScroll: true,
                onFinish: () => setResetting(false),
            },
        );
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    const activeToast = flashToast && flashToast !== dismissedToast ? flashToast : null;

    const renderSidebarContent = (onNavigate?: () => void) => (
        <>
            <div className="flex flex-col gap-6">
                <Link href="/" onClick={onNavigate}>
                    <KawalCairLogo variant="adaptive" />
                </Link>

                <nav className="flex flex-col gap-5" aria-label="Navigasi Utama">
                    {NAV_GROUPS.map((group) => (
                        <div key={group.label} className="flex flex-col gap-1">
                            <span className="px-3 pb-1 font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-light-on-surface-muted/80">
                                {group.label}
                            </span>
                            {group.items.map((item) => {
                                const isActive = item.key === activeNav;
                                const activeClass =
                                    'flex items-center gap-2.5 px-3.5 py-2.5 rounded-full font-label text-label-lg font-bold bg-[#FAF8F3] text-[#1F3D2B] border border-[#1F3D2B]/14 transition-colors';
                                const inactiveClass =
                                    'flex items-center gap-2.5 px-3.5 py-2.5 rounded-full font-label text-label-lg text-[#1F3D2B]/75 hover:bg-[#FAF8F3]/65 hover:text-[#1F3D2B] transition-colors';

                                if (item.key === 'approvals') {
                                    return (
                                        <Link
                                            key={item.key}
                                            href={item.href}
                                            onClick={onNavigate}
                                            aria-current={isActive ? 'page' : undefined}
                                            className={
                                                isActive
                                                    ? 'flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full font-label text-label-lg font-bold bg-[#FAF8F3] text-[#1F3D2B] border border-[#1F3D2B]/14 transition-colors'
                                                    : 'flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full font-label text-label-lg text-[#1F3D2B]/75 hover:bg-[#FAF8F3]/65 hover:text-[#1F3D2B] transition-colors'
                                            }
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <span
                                                    className={`material-symbols-outlined text-[18px] ${isActive ? 'text-[#4A551F]' : ''}`}
                                                    aria-hidden="true"
                                                >
                                                    {item.icon}
                                                </span>
                                                <span>{item.label}</span>
                                            </span>
                                            {badgeCount > 0 && (
                                                <span className="bg-[#ACBD5E] text-[#1F3D2B] min-w-6 h-5 px-1.5 rounded-full font-mono text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                                                    {badgeCount}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                }

                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        onClick={onNavigate}
                                        aria-current={isActive ? 'page' : undefined}
                                        className={isActive ? activeClass : inactiveClass}
                                    >
                                        <span
                                            className={`material-symbols-outlined text-[18px] ${isActive ? 'text-[#4A551F]' : ''}`}
                                            aria-hidden="true"
                                        >
                                            {item.icon}
                                        </span>
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>
            </div>

            <div className="flex flex-col gap-2.5">
                <div
                    className={
                        engineMode === 'gemini_live'
                            ? 'tag-healthy rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold text-light-on-healthy-soft flex items-center gap-1.5'
                            : 'tag-purple rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold text-light-secondary flex items-center gap-1.5'
                    }
                >
                    <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                    <span className="truncate">
                        {engineMode === 'gemini_live' ? 'Gemini API Live' : 'Fallback Deterministik'}
                    </span>
                </div>

                <div className="credix-card rounded-[16px] p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-brand-forest text-brand-sand font-title text-label-sm font-bold flex items-center justify-center shrink-0">
                            {initialsOf(user?.entity_name)}
                        </div>
                        <div className="min-w-0">
                            <p className="font-title text-label-sm font-semibold text-light-primary truncate">
                                {user?.entity_name ?? 'Fesyen Nusantara'}
                            </p>
                            <p className="font-mono text-[11px] text-light-on-surface-muted truncate">
                                {storeCount} Toko Aktif
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label="Keluar dari akun"
                        title="Keluar"
                        onClick={handleLogout}
                        className="w-7 h-7 rounded-md inline-flex items-center justify-center text-light-on-surface-muted hover:text-light-urgent shrink-0"
                    >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            logout
                        </span>
                    </button>
                </div>
            </div>
        </>
    );

    return (
        <div className="bg-[#EDE4D3] text-light-on-surface font-body antialiased min-h-dvh">
            <div className="min-h-dvh flex">
                {/* Desktop Minimal Credix Outer Left Rail */}
                <aside className="hidden lg:flex w-[240px] shrink-0 min-h-dvh bg-[#EDE4D3] flex-col justify-between p-5 sticky top-0 h-dvh">
                    {renderSidebarContent()}
                </aside>

                {/* Mobile Slide-Over Rail */}
                {mobileMenuOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex">
                        <div
                            className="fixed inset-0 bg-[#13261B]/55 backdrop-blur-xs"
                            aria-hidden="true"
                            onClick={() => setMobileMenuOpen(false)}
                        />
                        <aside className="relative w-[264px] max-w-[85vw] h-full bg-[#EDE4D3] border-r border-[#1F3D2B]/14 flex flex-col justify-between p-5 z-10">
                            <button
                                type="button"
                                aria-label="Tutup menu navigasi"
                                onClick={() => setMobileMenuOpen(false)}
                                className="self-end mb-2 credix-card w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface"
                            >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    close
                                </span>
                            </button>
                            <div className="flex-1 flex flex-col justify-between min-h-0">
                                {renderSidebarContent(() => setMobileMenuOpen(false))}
                            </div>
                        </aside>
                    </div>
                )}

                {/* Rounded Credix Inner Main Workspace Stage */}
                <div className="flex-1 min-w-0 flex flex-col gap-5 bg-[#FAF8F3] lg:my-3 lg:mr-3 lg:rounded-[28px] lg:border lg:border-[#1F3D2B]/10 p-4 sm:p-6 lg:p-7">
                    {/* Clean Sticky Pill Command Bar */}
                    <header className="min-h-14 sticky top-3 z-30 credix-card rounded-full px-4 sm:px-5 py-2 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-muted min-w-0">
                            <button
                                type="button"
                                aria-label="Buka menu navigasi"
                                aria-expanded={mobileMenuOpen}
                                onClick={() => setMobileMenuOpen(true)}
                                className="lg:hidden optical-well w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface shrink-0"
                            >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    menu
                                </span>
                            </button>
                            <span className="hidden sm:inline">Nusawache</span>
                            <span className="hidden sm:inline">/</span>
                            <span className="font-semibold text-light-primary truncate">{breadcrumb}</span>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                            <label htmlFor="rbac-role" className="sr-only">
                                Pilih Peran RBAC
                            </label>
                            <select
                                id="rbac-role"
                                value={user?.role ?? 'owner'}
                                onChange={(event) => handleRoleChange(event.target.value)}
                                className="optical-well rounded-full px-3.5 py-1.5 font-label text-label-sm text-light-on-surface"
                            >
                                {ROLE_OPTIONS.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                disabled={resetting}
                                onClick={handleResetSandbox}
                                className="hidden sm:inline-flex optical-well rounded-full px-4 py-1.5 font-label text-label-sm font-semibold text-light-primary hover:opacity-85 transition-opacity disabled:opacity-60"
                            >
                                {resetting ? 'Mereset...' : 'Reset Sandbox 450'}
                            </button>

                            {showNotifications && (
                                <div className="relative">
                                    <button
                                        type="button"
                                        aria-label="Notifikasi"
                                        aria-expanded={notifOpen}
                                        onClick={() => setNotifOpen((prev) => !prev)}
                                        className="optical-well w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface relative"
                                    >
                                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                            notifications
                                        </span>
                                        {badgeCount > 0 && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-light-urgent absolute top-1.5 right-1.5" />
                                        )}
                                    </button>

                                    {notifOpen && (
                                        <div className="absolute right-0 mt-2 w-72 optical-glass rounded-xl p-4 shadow-lg z-40 flex flex-col gap-2.5">
                                            <div className="flex items-center justify-between border-b border-light-primary/10 pb-2">
                                                <span className="font-label text-label-sm font-semibold text-light-primary">
                                                    Antrean HITL ({badgeCount})
                                                </span>
                                                <Link
                                                    href="/approvals"
                                                    onClick={() => setNotifOpen(false)}
                                                    className="font-label text-label-sm text-light-secondary hover:underline"
                                                >
                                                    Buka Inbox
                                                </Link>
                                            </div>
                                            {previewQueue.length === 0 ? (
                                                <p className="font-body text-body-sm text-light-on-surface-muted">
                                                    Semua gerbang telah diselesaikan.
                                                </p>
                                            ) : (
                                                previewQueue.map((gate) => (
                                                    <Link
                                                        key={gate.id}
                                                        href="/approvals"
                                                        onClick={() => setNotifOpen(false)}
                                                        className="optical-well rounded-lg p-2.5 flex flex-col gap-0.5 hover:opacity-90"
                                                    >
                                                        <span className="font-title text-label-sm font-semibold text-light-primary truncate">
                                                            {gate.title}
                                                        </span>
                                                        <span className="font-body text-body-sm text-light-on-surface-muted">
                                                            {gate.detail} · {gate.sla}
                                                        </span>
                                                    </Link>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </header>

                    {activeToast && (
                        <div
                            role="status"
                            className="tag-healthy rounded-full px-5 py-2.5 flex items-center justify-between gap-3 font-body text-body-sm text-light-on-healthy-soft"
                        >
                            <span>{activeToast}</span>
                            <button
                                type="button"
                                onClick={() => setDismissedToast(activeToast)}
                                className="font-label text-label-sm font-semibold underline underline-offset-2"
                            >
                                Tutup
                            </button>
                        </div>
                    )}

                    {children}
                </div>
            </div>
        </div>
    );
}
