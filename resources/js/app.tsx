import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

const PUBLIC_NAV_ORDER = ['/', '/features', '/about', '/blog', '/contact', '/login', '/register'] as const;

function normalizePath(raw: string | URL): string {
    try {
        const pathname = typeof raw === 'string' ? new URL(raw, window.location.origin).pathname : raw.pathname;
        if (pathname.length > 1 && pathname.endsWith('/')) {
            return pathname.slice(0, -1);
        }
        return pathname || '/';
    } catch {
        return '/';
    }
}

function getNavIndex(pathname: string): number {
    return PUBLIC_NAV_ORDER.indexOf(pathname as (typeof PUBLIC_NAV_ORDER)[number]);
}

function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    let cleanupTimer: number | null = null;
    let curtainTimer: number | null = null;
    let activeSweep: { from: string; to: string; dir: 1 | -1; isPublic: boolean } | null = null;
    let currentPath = normalizePath(window.location.href);

    const clearNavState = () => {
        if (cleanupTimer !== null) {
            window.clearTimeout(cleanupTimer);
            cleanupTimer = null;
        }
        delete document.documentElement.dataset.kcNav;
    };

    const spawnSweepCurtain = (dir: 1 | -1) => {
        const existing = document.getElementById('kc-sweep-curtain');
        if (existing) {
            existing.remove();
        }
        if (curtainTimer !== null) {
            window.clearTimeout(curtainTimer);
            curtainTimer = null;
        }

        const curtain = document.createElement('div');
        curtain.id = 'kc-sweep-curtain';
        curtain.setAttribute('aria-hidden', 'true');
        curtain.style.setProperty('--kc-sweep-dir', String(dir));
        document.body.appendChild(curtain);

        curtainTimer = window.setTimeout(() => {
            curtain.remove();
            curtainTimer = null;
        }, 560);
    };

    router.on('start', (event) => {
        if (prefersReducedMotion()) {
            activeSweep = null;
            return;
        }

        const visit = event.detail.visit;
        if (visit.method !== 'get') {
            activeSweep = null;
            return;
        }

        const from = normalizePath(currentPath);
        const to = normalizePath(visit.url);
        if (from === to) {
            activeSweep = null;
            return;
        }

        const fromIdx = getNavIndex(from);
        const toIdx = getNavIndex(to);
        const isPublic = fromIdx !== -1 && toIdx !== -1;
        const dir: 1 | -1 = isPublic && toIdx < fromIdx ? -1 : 1;

        activeSweep = { from, to, dir, isPublic };
        document.documentElement.style.setProperty('--kc-sweep-dir', String(dir));
        document.documentElement.dataset.kcNav = isPublic ? 'leave' : 'fade-leave';

        if (cleanupTimer !== null) {
            window.clearTimeout(cleanupTimer);
        }
        cleanupTimer = window.setTimeout(clearNavState, 1600);
    });

    router.on('navigate', (event) => {
        const nextPath = normalizePath(event.detail.page.url);
        const prevPath = currentPath;
        currentPath = nextPath;

        if (event.detail.type === 'initial' || prefersReducedMotion() || nextPath === prevPath) {
            activeSweep = null;
            return;
        }

        const fromIdx = getNavIndex(prevPath);
        const toIdx = getNavIndex(nextPath);
        const isPublic = activeSweep ? activeSweep.isPublic : fromIdx !== -1 && toIdx !== -1;
        const dir: 1 | -1 = activeSweep ? activeSweep.dir : isPublic && toIdx < fromIdx ? -1 : 1;
        activeSweep = null;

        document.documentElement.style.setProperty('--kc-sweep-dir', String(dir));
        document.documentElement.dataset.kcNav = isPublic ? 'enter' : 'fade-enter';

        if (isPublic) {
            spawnSweepCurtain(dir);
        }

        if (cleanupTimer !== null) {
            window.clearTimeout(cleanupTimer);
        }
        // Clear data-kc-nav right after animation completes so <main> returns to transform: none (preserving position: sticky).
        cleanupTimer = window.setTimeout(clearNavState, isPublic ? 560 : 320);
    });

    const resetOnAbort = () => {
        activeSweep = null;
        if (
            document.documentElement.dataset.kcNav === 'leave' ||
            document.documentElement.dataset.kcNav === 'fade-leave'
        ) {
            clearNavState();
        }
    };

    router.on('cancel', resetOnAbort);
    router.on('error', resetOnAbort);
    router.on('finish', (event) => {
        if (!event.detail.visit.completed) {
            resetOnAbort();
        }
    });
}

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#8B5CF6',
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
