import type { Role } from '@/lib/auth/session';

export interface ShopNavItem {
    label: string;
    href: string;
}


export function isNavActive(pathname: string | null, href: string): boolean {
    if (!pathname) {
        return false;
    }
    return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

const CATALOGUE: ShopNavItem = { label: 'Catalogue', href: '/catalogue' };

export function shopNavItems(role: Role | null): ShopNavItem[] {
    if (role === 'CLIENT') {
        return [{ label: 'Tableau de bord', href: '/' }, CATALOGUE, { label: 'Mes commandes', href: '/commandes' }];
    }
    return [CATALOGUE];
}