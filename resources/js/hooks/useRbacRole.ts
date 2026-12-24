import { useCallback, useState } from 'react';

export const RBAC_ROLES = ['Owner · Akses Penuh', 'Admin Keuangan', 'Admin Gudang', 'Akuntan'] as const;

export type RbacRole = (typeof RBAC_ROLES)[number];

const ROLE_STORAGE_KEY = 'kawalcair-rbac-role';

export const SANDBOX_CHIP_TO_ROLE: Record<'Owner' | 'Admin' | 'Gudang' | 'Akuntan', RbacRole> = {
    Owner: 'Owner · Akses Penuh',
    Admin: 'Admin Keuangan',
    Gudang: 'Admin Gudang',
    Akuntan: 'Akuntan',
};

function readInitialRole(): RbacRole {
    if (typeof window === 'undefined') {
        return 'Owner · Akses Penuh';
    }

    try {
        const stored = localStorage.getItem(ROLE_STORAGE_KEY);
        if (stored && (RBAC_ROLES as readonly string[]).includes(stored)) {
            return stored as RbacRole;
        }
    } catch {
        // Ignore storage restrictions
    }

    return 'Owner · Akses Penuh';
}

export function useRbacRole() {
    const [role, setRoleState] = useState<RbacRole>(readInitialRole);

    const setRole = useCallback((nextRole: RbacRole) => {
        setRoleState(nextRole);
        try {
            localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
        } catch {
            // Ignore storage restrictions
        }
    }, []);

    return { role, setRole };
}
