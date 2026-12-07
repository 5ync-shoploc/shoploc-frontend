'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { clearSession, loadSession, saveSession, updateSessionIdentity } from './session';
import type { CurrentUser, Role, TokenResponse } from './session';

export type { CurrentUser, Role };

interface CurrentUserContextValue {
    user: CurrentUser | null;
    /** false tant que la session mémorisée n'est pas encore relue : attendre avant d'appeler l'API ou de rediriger. */
    ready: boolean;
    /** Enregistre la session après une connexion réussie (voir lib/api/auth.ts). Renvoie l'utilisateur connecté. */
    login: (tokens: TokenResponse) => CurrentUser | null;
    /** Déconnexion : efface la session et renvoie vers la page de connexion. */
    logout: () => void;
    /** Met à jour le nom/e-mail affichés (après modification du profil), sans reconnexion. */
    updateIdentity: (identity: { name?: string; email?: string }) => void;
}

const CurrentUserContext = createContext<CurrentUserContextValue>({
    user: null,
    ready: false,
    login: () => null,
    logout: () => {},
    updateIdentity: () => {}
});

export function CurrentUserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [ready, setReady] = useState(false);

    // Au chargement de la page, on relit la session mémorisée par le navigateur (si elle n'a pas expiré).
    useEffect(() => {
        setUser(loadSession());
        setReady(true);
    }, []);

    const login = (tokens: TokenResponse) => {
        const next = saveSession(tokens);
        setUser(next);
        return next;
    };

    const logout = () => {
        clearSession();
        setUser(null);
    };

    const updateIdentity = (identity: { name?: string; email?: string }) => {
        const next = updateSessionIdentity(identity);
        if (next) {
            setUser(next);
        }
    };

    return <CurrentUserContext.Provider value={{ user, ready, login, logout, updateIdentity }}>{children}</CurrentUserContext.Provider>;
}

export function useCurrentUser() {
    return useContext(CurrentUserContext);
}
