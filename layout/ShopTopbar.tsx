'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { classNames } from 'primereact/utils';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import ShopAccountMenu from './ShopAccountMenu';
import { isNavActive, shopNavItems } from './shopNav';


const ShopTopbar = () => {
    const { user } = useCurrentUser();
    const pathname = usePathname();
    const items = shopNavItems(user?.role ?? null);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!menuOpen) {
            return;
        }
        const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [menuOpen]);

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
                    <button type="button" className="shop-icon-btn shop-menu-toggle" aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOpen} aria-controls="shop-mobile-menu" onClick={() => setMenuOpen((value) => !value)}>
                        <i className={classNames('pi', menuOpen ? 'pi-times' : 'pi-bars')} aria-hidden="true" />
                    </button>
                </div>
            </div>

            {menuOpen && (
                <>
                    <div className="shop-mobile-backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />
                    <nav id="shop-mobile-menu" className="shop-mobile-menu" aria-label="Navigation principale">
                        <ul>
                            {items.map((item) => (
                                <li key={item.href}>
                                    <Link href={item.href} className={classNames('shop-mobile-link', { 'is-active': isNavActive(pathname, item.href) })} aria-current={isNavActive(pathname, item.href) ? 'page' : undefined}>
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </>
            )}
        </header>
    );
};

export default ShopTopbar;
