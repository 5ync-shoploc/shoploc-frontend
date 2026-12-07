import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { classNames } from 'primereact/utils';
import React, { forwardRef, useContext, useImperativeHandle, useRef } from 'react';
import { AppTopbarRef } from '@/types';
import { LayoutContext } from './context/layoutcontext';
import { Avatar } from 'primereact/avatar';
import { Menu } from 'primereact/menu';
import { MenuItem } from 'primereact/menuitem';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';

const AppTopbar = forwardRef<AppTopbarRef>((props, ref) => {
    const { layoutState, onMenuToggle, showProfileSidebar } = useContext(LayoutContext);
    const { user, ready, logout } = useCurrentUser();
    const router = useRouter();
    const menubuttonRef = useRef(null);
    const topbarmenuRef = useRef(null);
    const topbarmenubuttonRef = useRef(null);
    const profileMenuRef = useRef<Menu>(null);

    useImperativeHandle(ref, () => ({
        menubutton: menubuttonRef.current,
        topbarmenu: topbarmenuRef.current,
        topbarmenubutton: topbarmenubuttonRef.current
    }));

    /** RG05 : ferme la session puis ramène le visiteur au catalogue. */
    const signOut = () => {
        logout();
        router.push('/categories');
    };

    /** Actions du menu Profil, au menu pour tout utilisateur connecté. */
    const profileItems: MenuItem[] = [
        { label: 'Mon profil', icon: 'pi pi-user', command: () => router.push('/profil') },
        { label: 'Modifier mon profil', icon: 'pi pi-pencil', command: () => router.push('/profil/modifier') },
        { label: 'Changer mon mot de passe', icon: 'pi pi-key', command: () => router.push('/profil/mot-de-passe') },
        { separator: true },
        { label: 'Se déconnecter', icon: 'pi pi-sign-out', command: signOut }
    ];

    const displayName = user ? user.name ?? user.label : '';

    const avatar = (
        <Avatar
            label={displayName.charAt(0).toUpperCase()}
            shape="circle"
            style={{ backgroundColor: 'var(--primary-color)', color: '#fff' }}
        />
    );

    return (
        <div className="layout-topbar">
            <Link href="/" className="layout-topbar-logo">
                <span className="font-bold" style={{ letterSpacing: '0.12em' }}>
                    SHOPLOC
                </span>
            </Link>

            <button ref={menubuttonRef} type="button" className="p-link layout-menu-button layout-topbar-button" onClick={onMenuToggle}>
                <i className="pi pi-bars" />
            </button>

            <button ref={topbarmenubuttonRef} type="button" className="p-link layout-topbar-menu-button layout-topbar-button" onClick={showProfileSidebar}>
                <i className="pi pi-ellipsis-v" />
            </button>

            <div ref={topbarmenuRef} className={classNames('layout-topbar-menu', { 'layout-topbar-menu-mobile-active': layoutState.profileSidebarVisible })}>
                {!ready ? null : user ? (
                    <>
                        <button
                            type="button"
                            className="layout-topbar-profile p-link"
                            aria-haspopup="true"
                            aria-controls="profile-menu"
                            title="Menu du profil"
                            onClick={(event) => profileMenuRef.current?.toggle(event)}
                        >
                            {avatar}
                            <span className="layout-topbar-profile-name">{user.name ?? user.label}</span>
                            <i className="pi pi-angle-down text-sm" />
                        </button>
                        <Menu id="profile-menu" model={profileItems} popup ref={profileMenuRef} />
                    </>
                ) : (
                    <>
                        <Link href="/auth/login" className="p-button p-button-text p-button-sm">
                            Se connecter
                        </Link>
                        <Link href="/auth/register" className="p-button p-button-outlined p-button-sm">
                            S&apos;inscrire
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
});

AppTopbar.displayName = 'AppTopbar';

export default AppTopbar;
