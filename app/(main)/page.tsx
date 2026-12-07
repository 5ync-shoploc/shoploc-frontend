'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import ClientDashboard from '@/components/dashboard/ClientDashboard';
import MerchantDashboard from '@/components/dashboard/MerchantDashboard';
import CategoryLanding from '@/components/home/CategoryLanding';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { getMyProfile } from '@/lib/api/profile';

/** Visiteur : accueil par catégories. Connecté : tableau de bord, dont le contenu dépend du rôle. */
export default function Dashboard() {
    const { user, ready } = useCurrentUser();
    // prénom affiché en en-tête ; retombe sur l'e-mail (user.label) tant qu'il n'est pas chargé
    const [firstName, setFirstName] = useState<string | null>(null);

    useEffect(() => {
        if (!user) {
            return;
        }
        let cancelled = false;
        getMyProfile(user)
            .then((profile) => !cancelled && setFirstName(profile.firstName))
            .catch(() => {
                // pas grave : l'en-tête retombe sur l'e-mail
            });
        return () => {
            cancelled = true;
        };
    }, [user]);

    if (!ready) return null;
    if (!user) return <CategoryLanding />;

    return (
        <>
            <h4 className="mb-4">Bonjour {firstName ?? user?.label ?? ''}</h4>

            {user?.role === 'CLIENT' && <ClientDashboard user={user} />}
            {user?.role === 'COMMERCANT' && <MerchantDashboard user={user} />}
            {user?.role !== 'CLIENT' && user?.role !== 'COMMERCANT' && (
                <div className="card">
                    Aucun tableau de bord pour ce rôle pour l’instant. Parcourez le <Link href="/categories">catalogue</Link>.
                </div>
            )}
        </>
    );
}
