import type { Role } from '@/lib/auth/session';

export interface ShopNavItem {
    label: string;
    href: string;
}


// « Catalogue » (/categories) reste actif sur les pages /catalogue et /catalogue/{id}
const ACTIVE_ALIASES: Record<string, string[]> = { '/categories': ['/catalogue'] };

export function isNavActive(pathname: string | null, href: string): boolean {
    if (!pathname) {
        return false;
    }
    return [href, ...(ACTIVE_ALIASES[href] ?? [])].some((h) => (h === '/' ? pathname === '/' : pathname === h || pathname.startsWith(`${h}/`)));
}

const CATALOGUE: ShopNavItem = { label: 'Catalogue', href: '/categories' };

export function shopNavItems(role: Role | null): ShopNavItem[] {
    if (role === 'CLIENT') {
        return [{ label: 'Tableau de bord', href: '/' }, CATALOGUE, { label: 'Mes commandes', href: '/commandes' }];
    }
    return [CATALOGUE];
}