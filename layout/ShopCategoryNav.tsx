'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import React from 'react';
import { classNames } from 'primereact/utils';
import { categoryHref, useCategories } from '@/lib/catalog/categories';

interface ShopCategoryNavProps {
    /** Le style des liens diffère entre la barre du haut et le menu mobile. */
    variant: 'desktop' | 'mobile';
    /** Appelé au clic sur un lien (le menu mobile se ferme, même si seule la catégorie change). */
    onNavigate?: () => void;
}

/** Liste de toutes les catégories ; chaque lien ouvre le catalogue de cette catégorie. */
const ShopCategoryNav = ({ variant, onNavigate }: ShopCategoryNavProps) => {
    const { categories } = useCategories();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const activeId = pathname === '/catalogue' ? searchParams.get('categorie') : null;
    const linkClass = variant === 'desktop' ? 'shop-topbar-link' : 'shop-mobile-link';

    return (
        <ul>
            {categories.map((category) => {
                const active = activeId === String(category.id);
                return (
                    <li key={category.id}>
                        <Link href={categoryHref(category.id)} className={classNames(linkClass, { 'is-active': active })} aria-current={active ? 'page' : undefined} onClick={onNavigate}>
                            {category.label}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
};

export default ShopCategoryNav;
