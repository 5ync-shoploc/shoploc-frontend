'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import RequireRole from '@/components/auth/RequireRole';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { ApiError } from '@/lib/api/http';
import { getMyProfile, type ProfileResponse } from '@/lib/api/profile';

const ROLE_LABELS: Record<string, string> = {
    CLIENT: 'Client',
    COMMERCANT: 'Commerçant',
    COLLECTIVITE: 'Collectivité',
    ADMIN: 'Administrateur'
};

/** RG02 : consultation des informations personnelles de l'utilisateur connecté. */
export default function ProfilePage() {
    const { user, ready } = useCurrentUser();
    const router = useRouter();
    const [profile, setProfile] = useState<ProfileResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!ready || !user) {
            return;
        }
        let cancelled = false;
        setLoading(true);
        setError(null);
        getMyProfile(user)
            .then((data) => !cancelled && setProfile(data))
            .catch((e) => !cancelled && setError(e instanceof ApiError ? e.message : 'Erreur inattendue.'))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
        // Recharge uniquement quand le compte change, pas quand son nom affiché change.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, user?.id]);

    return (
        <RequireRole>
            <div className="card">
                <div className="flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                    <h5 className="m-0">Mon profil</h5>
                    <div className="flex flex-wrap gap-2">
                        <Button label="Modifier mon profil" icon="pi pi-pencil" outlined onClick={() => router.push('/profil/modifier')} />
                        <Button label="Changer mon mot de passe" icon="pi pi-key" text onClick={() => router.push('/profil/mot-de-passe')} />
                    </div>
                </div>

                {error && <Message severity="error" className="mb-3 w-full justify-content-start" text={error} />}

                {loading && !profile && (
                    <div className="flex align-items-center gap-2 text-600">
                        <i className="pi pi-spin pi-spinner" />
                        Chargement de votre profil…
                    </div>
                )}

                {profile && (
                    <div className="grid">
                        <div className="col-12 md:col-6">
                            <div className="text-500 text-sm mb-1">Nom</div>
                            <div className="text-900 font-medium">{profile.lastName}</div>
                        </div>
                        <div className="col-12 md:col-6">
                            <div className="text-500 text-sm mb-1">Prénom</div>
                            <div className="text-900 font-medium">{profile.firstName}</div>
                        </div>
                        <div className="col-12 md:col-6">
                            <div className="text-500 text-sm mb-1">E-mail</div>
                            <div className="text-900 font-medium">{profile.email}</div>
                        </div>
                        <div className="col-12 md:col-6">
                            <div className="text-500 text-sm mb-1">Téléphone</div>
                            <div className="text-900 font-medium">{profile.phone || '—'}</div>
                        </div>
                        <div className="col-12 md:col-6">
                            <div className="text-500 text-sm mb-1">Type de compte</div>
                            <div className="text-900 font-medium">{ROLE_LABELS[profile.role] ?? profile.role}</div>
                        </div>
                    </div>
                )}
            </div>
        </RequireRole>
    );
}
