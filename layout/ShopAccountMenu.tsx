'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useCurrentUser, type CurrentUser } from '@/lib/auth/CurrentUserContext';
import { useOutsideClick } from './useOutsideClick';

const ShopAccountMenu = ({ user }: { user: CurrentUser }) => {
    const { logout } = useCurrentUser();
    const router = useRouter();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const close = useCallback(() => setOpen(false), []);
    useOutsideClick(rootRef, open, close);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    const signOut = () => {
        setOpen(false);
        logout();
        router.push('/auth/login');
    };

    const displayName = user.name ?? user.label;

    return (
        <div
            ref={rootRef}
            className="shop-account"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    setOpen(false);
                    triggerRef.current?.focus();
                }
            }}
        >
            <button ref={triggerRef} type="button" className="shop-icon-btn shop-avatar" aria-label="Mon compte" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
                {displayName.charAt(0).toUpperCase()}
            </button>

            {open && (
                <div className="shop-account-panel">
                    <div className="shop-account-identity">
                        <strong>{displayName}</strong>
                        {user.name && <span>{user.label}</span>}
                    </div>
                    <Link href="/profil" className="shop-account-item">
                        <i className="pi pi-user" aria-hidden="true" />
                        Mon profil
                    </Link>
                    <Link href="/profil/modifier" className="shop-account-item">
                        <i className="pi pi-pencil" aria-hidden="true" />
                        Modifier mon profil
                    </Link>
                    <Link href="/profil/mot-de-passe" className="shop-account-item">
                        <i className="pi pi-key" aria-hidden="true" />
                        Changer mon mot de passe
                    </Link>
                    <Link href="/commandes" className="shop-account-item">
                        <i className="pi pi-list" aria-hidden="true" />
                        Mes commandes
                    </Link>
                    <button type="button" className="shop-account-item" onClick={signOut}>
                        <i className="pi pi-sign-out" aria-hidden="true" />
                        Se déconnecter
                    </button>
                </div>
            )}
        </div>
    );
};

export default ShopAccountMenu;
