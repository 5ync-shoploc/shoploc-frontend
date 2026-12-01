'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { classNames } from 'primereact/utils';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { isNavActive, shopNavItems } from './shopNav';
import ShopAccountMenu from './ShopAccountMenu';

const ShopTopbar = () => {
    const { user } = useCurrentUser();
    const pathname = usePathname();
    const items = shopNavItems(user?.role ?? null);

    return (
        <header className="shop-topbar">
            <div className="shop-topbar-inner">
                <Link href="/" className="shop-topbar-logo" aria-label="SHOPLOC, accueil">
                    SHOPLOC
                </Link>

                <nav className="shop-topbar-nav" aria-label="Navigation principale">
                    <ul>
                        {items.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className={classNames('shop-topbar-link', { 'is-active': isNavActive(pathname, item.href) })} aria-current={isNavActive(pathname, item.href) ? 'page' : undefined}>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="shop-topbar-actions">
                    {!user && (
                        <>
                            <Link href="/auth/login" className="shop-btn shop-btn-outline">
                                Se connecter
                            </Link>
                            <Link href="/auth/register" className="shop-btn shop-btn-solid">
                                S&apos;inscrire
                            </Link>
                        </>
                    )}
                    {user && (
                        <>
                            <Link href="/panier" className="shop-icon-btn" aria-label="Mon panier">
                                <i className="pi pi-shopping-cart" aria-hidden="true" />
                            </Link>
                            <ShopAccountMenu user={user} />
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

export default ShopTopbar;