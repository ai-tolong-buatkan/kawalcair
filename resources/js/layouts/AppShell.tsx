import { Link } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

import { KawalCairLogo } from '../components/KawalCairLogo';
import { DASHBOARD_HITL_QUEUE } from '../data/kawalcairStatic';
import { RBAC_ROLES, useRbacRole, type RbacRole } from '../hooks/useRbacRole';
import { useTheme } from '../hooks/useTheme';

export type NavKey = 'dashboard' | 'ingest' | 'agent' | 'approvals' | 'analytics' | 'audit';

interface AppShellProps {
    activeNav: NavKey;
    breadcrumb: string;
    showNotifications?: boolean;
    pendingCount?: number;
    children: ReactNode;
}

const NAV_ITEMS: { key: NavKey; href: string; icon: string; label: string }[] = [
    { key: 'dashboard', href: '/dashboard', icon: 'space_dashboard', label: 'Dashboard' },
    { key: 'ingest', href: '/ingest', icon: 'inventory_2', label: 'Impor & Vault' },
    { key: 'agent', href: '/agent', icon: 'terminal', label: 'Agent Command' },
    { key: 'approvals', href: '/approvals', icon: 'verified_user', label: 'Approval Inbox' },
    { key: 'analytics', href: '/analytics', icon: 'analytics', label: 'Margin & COD Lab' },
    { key: 'audit', href: '/audit', icon: 'history_edu', label: 'Audit & Arsip' },
];

export function AppShell({
    activeNav,
    breadcrumb,
    showNotifications = false,
    pendingCount = 3,
    children,
}: AppShellProps) {
    const { isDark, toggleTheme } = useTheme();
    const { role, setRole } = useRbacRole();
    const [sandboxLoaded, setSandboxLoaded] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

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

    const renderSidebarContent = (onNavigate?: () => void) => (
        <>
            <div className="flex flex-col gap-7">
                <Link href="/" onClick={onNavigate}>
                    <KawalCairLogo variant="adaptive" />
                </Link>

                <nav className="flex flex-col gap-1" aria-label="Navigasi Utama">
                    {NAV_ITEMS.map((item) => {
                        const isActive = item.key === activeNav;
                        const activeClass =
                            'optical-well flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-label text-label-lg font-semibold text-light-primary dark:text-dark-primary border-l-2 border-l-light-primary dark:border-l-dark-primary';
                        const inactiveClass =
                            'flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-label text-label-lg text-light-on-surface-muted dark:text-dark-on-surface-muted hover:bg-light-primary/5 dark:hover:bg-dark-primary/5 transition-colors';

                        if (item.key === 'approvals') {
                            return (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    onClick={onNavigate}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={
                                        isActive
                                            ? 'optical-well flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg font-label text-label-lg font-semibold text-light-primary dark:text-dark-primary border-l-2 border-l-light-primary dark:border-l-dark-primary'
                                            : 'flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg font-label text-label-lg text-light-on-surface-muted dark:text-dark-on-surface-muted hover:bg-light-primary/5 dark:hover:bg-dark-primary/5 transition-colors'
                                    }
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                            {item.icon}
                                        </span>
                                        <span>{item.label}</span>
                                    </span>
                                    <span className="bg-light-urgent text-light-on-urgent dark:bg-dark-urgent dark:text-dark-on-urgent min-w-6 h-5 px-1.5 rounded-full font-mono text-mono-sm inline-flex items-center justify-center tabular-nums">
                                        {pendingCount}
                                    </span>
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
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    {item.icon}
                                </span>
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="optical-well rounded-lg p-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-title text-label-sm font-semibold flex items-center justify-center shrink-0">
                    TF
                </div>
                <div className="min-w-0">
                    <p className="font-title text-label-lg font-semibold text-light-primary dark:text-dark-primary truncate">
                        Fesyen Nusantara
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-muted dark:text-dark-on-surface-muted truncate">
                        3 Toko Aktif
                    </p>
                </div>
            </div>
        </>
    );

    return (
        <div className="aurora-canvas text-light-on-surface dark:text-dark-on-surface font-body antialiased min-h-dvh relative">
            <div aria-hidden="true" className="noise-overlay pointer-events-none fixed inset-0 opacity-[0.025] z-0" />

            <div className="relative z-10 min-h-dvh flex">
                {/* Desktop Slim Frosted Left Rail (232px) */}
                <aside className="hidden lg:flex w-[232px] shrink-0 min-h-dvh optical-glass border-r border-light-primary/10 dark:border-dark-primary/15 flex-col justify-between p-5 sticky top-0 h-dvh">
                    {renderSidebarContent()}
                </aside>

                {/* Mobile Slide-Over Rail */}
                {mobileMenuOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex">
                        <div
                            className="fixed inset-0 bg-brand-navy/40 backdrop-blur-xs"
                            aria-hidden="true"
                            onClick={() => setMobileMenuOpen(false)}
                        />
                        <aside className="relative w-[248px] max-w-[85vw] h-full optical-glass border-r border-light-primary/15 dark:border-dark-primary/20 flex flex-col justify-between p-5 z-10">
                            <button
                                type="button"
                                aria-label="Tutup menu navigasi"
                                onClick={() => setMobileMenuOpen(false)}
                                className="self-end mb-2 optical-well w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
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

                {/* Main Workspace */}
                <div className="flex-1 min-w-0 flex flex-col gap-4 xl:gap-5 p-4 sm:p-5 lg:px-8 lg:py-4">
                    {/* Ultra-Thin Floating Glass Command Bar (56px) */}
                    <header className="min-h-12 xl:min-h-14 sticky top-3 z-30 optical-glass rounded-lg px-4 sm:px-5 py-1.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted min-w-0">
                            <button
                                type="button"
                                aria-label="Buka menu navigasi"
                                aria-expanded={mobileMenuOpen}
                                onClick={() => setMobileMenuOpen(true)}
                                className="lg:hidden optical-well w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface shrink-0"
                            >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    menu
                                </span>
                            </button>
                            <span className="hidden sm:inline">KawalCair</span>
                            <span className="hidden sm:inline">/</span>
                            <span className="font-semibold text-light-primary dark:text-dark-primary truncate">
                                {breadcrumb}
                            </span>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                            <label htmlFor="rbac-role" className="sr-only">
                                Pilih Peran RBAC
                            </label>
                            <select
                                id="rbac-role"
                                value={role}
                                onChange={(event) => setRole(event.target.value as RbacRole)}
                                className="optical-well rounded-md px-2.5 py-1.5 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-1 focus:ring-light-secondary"
                            >
                                {RBAC_ROLES.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                onClick={() => setSandboxLoaded((prev) => !prev)}
                                className="hidden sm:inline-flex optical-well rounded-md px-3 py-1.5 font-label text-label-sm text-light-primary dark:text-dark-primary hover:opacity-85 transition-opacity"
                            >
                                {sandboxLoaded ? '450 Order Dimuat' : 'Sandbox 450 Order'}
                            </button>

                            {showNotifications && (
                                <div className="relative">
                                    <button
                                        type="button"
                                        aria-label="Notifikasi"
                                        aria-expanded={notifOpen}
                                        onClick={() => setNotifOpen((prev) => !prev)}
                                        className="optical-well w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface relative"
                                    >
                                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                            notifications
                                        </span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-light-urgent dark:bg-dark-urgent absolute top-1.5 right-1.5" />
                                    </button>

                                    {notifOpen && (
                                        <div className="absolute right-0 mt-2 w-72 optical-glass rounded-xl p-4 shadow-lg z-40 flex flex-col gap-2.5">
                                            <div className="flex items-center justify-between border-b border-light-primary/10 dark:border-dark-primary/15 pb-2">
                                                <span className="font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                                                    Antrean HITL ({pendingCount})
                                                </span>
                                                <Link
                                                    href="/approvals"
                                                    onClick={() => setNotifOpen(false)}
                                                    className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
                                                >
                                                    Buka Inbox
                                                </Link>
                                            </div>
                                            {DASHBOARD_HITL_QUEUE.map((gate) => (
                                                <Link
                                                    key={gate.title}
                                                    href="/approvals"
                                                    onClick={() => setNotifOpen(false)}
                                                    className="optical-well rounded-lg p-2.5 flex flex-col gap-0.5 hover:opacity-90"
                                                >
                                                    <span className="font-title text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                                                        {gate.title}
                                                    </span>
                                                    <span className="font-body text-body-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                                                        {gate.detail}
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            <button
                                id="theme-toggle"
                                type="button"
                                aria-label="Ubah mode tampilan"
                                onClick={toggleTheme}
                                className="optical-well w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
                            >
                                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                                    {isDark ? 'light_mode' : 'dark_mode'}
                                </span>
                            </button>
                        </div>
                    </header>

                    {children}
                </div>
            </div>
        </div>
    );
}
