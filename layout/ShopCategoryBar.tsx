'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';
import { classNames } from 'primereact/utils';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { categoryHref, useCategories } from '@/lib/catalog/categories';

// pages où la barre est affichée (la fiche article /catalogue/{id} n'en fait pas partie)
const PATHS_WITH_BAR = ['/categories', '/catalogue'];

/** Vrai sur /categories, /catalogue, et sur l'accueil quand c'est la page d'accueil visiteur (pas le tableau de bord). */
export function useShowCategoryBar(): boolean {
    const pathname = usePathname();
    const { user, ready } = useCurrentUser();
    if (pathname && PATHS_WITH_BAR.includes(pathname)) {
        return true;
    }
    return pathname === '/' && ready && !user;
}

const CategoryLinks = () => {
    const { categories } = useCategories();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const activeId = pathname === '/catalogue' ? searchParams.get('categorie') : null;

    return (
        <ul>
            {categories.map((category) => {
                const active = activeId === String(category.id);
                return (
                    <li key={category.id}>
                        <Link href={categoryHref(category.id)} className={classNames('shop-category-link', { 'is-active': active })} aria-current={active ? 'page' : undefined}>
                            {category.label}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
};

/** Barre avec toutes les catégories, sous la navbar : chaque lien ouvre le catalogue de cette catégorie. */
const ShopCategoryBar = () => {
    return (
        <nav className="shop-category-bar" aria-label="Catégories">
            <Suspense fallback={null}>
                <CategoryLinks />
            </Suspense>
        </nav>
    );
};

export default ShopCategoryBar;
