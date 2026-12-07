'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import RequireRole from '@/components/auth/RequireRole';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { useAuthForm } from '@/lib/auth/useAuthForm';
import { ApiError } from '@/lib/api/http';
import { getMyProfile, updateMyProfile } from '@/lib/api/profile';

interface ProfileForm {
    lastName: string;
    firstName: string;
    email: string;
    phone: string;
}

const EMPTY_FORM: ProfileForm = { lastName: '', firstName: '', email: '', phone: '' };

/** RG03 : modification des informations personnelles, avec confirmation d'enregistrement. */
export default function EditProfilePage() {
    const { user, ready, updateIdentity } = useCurrentUser();
    const router = useRouter();
    const toast = useRef<Toast>(null);
    const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!ready || !user) {
            return;
        }
        let cancelled = false;
        setLoading(true);
        setLoadError(null);
        getMyProfile(user)
            .then((profile) => {
                if (cancelled) return;
                setForm({
                    lastName: profile.lastName,
                    firstName: profile.firstName,
                    email: profile.email,
                    phone: profile.phone ?? ''
                });
            })
            .catch((e) => !cancelled && setLoadError(e instanceof ApiError ? e.message : 'Erreur inattendue.'))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
        // Recharge uniquement quand le compte change, pas quand son nom affiché change.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, user?.id]);

    const { error, busy, submit } = useAuthForm(async () => {
        const updated = await updateMyProfile(user, {
            ...form,
            lastName: form.lastName.trim(),
            firstName: form.firstName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim() ? form.phone.trim() : null
        });
        setForm({
            lastName: updated.lastName,
            firstName: updated.firstName,
            email: updated.email,
            phone: updated.phone ?? ''
        });
        // RG03 : la Top Bar suit immédiatement le nouveau nom / e-mail,
        // sans attendre une reconnexion (le jeton garde les anciennes valeurs).
        updateIdentity({
            name: `${updated.firstName} ${updated.lastName}`.trim(),
            email: updated.email
        });
        toast.current?.show({
            severity: 'success',
            summary: 'Profil mis à jour',
            detail: 'Vos informations personnelles ont bien été enregistrées.'
        });
    });

    const update = (field: keyof ProfileForm, value: string) => setForm((current) => ({ ...current, [field]: value }));

    return (
        <RequireRole>
            <div className="card">
                <Toast ref={toast} />
                <div className="flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                    <h5 className="m-0">Modifier mon profil</h5>
                    <Button label="Retour à mon profil" icon="pi pi-arrow-left" text onClick={() => router.push('/profil')} />
                </div>

                {loadError && <Message severity="error" className="mb-3 w-full justify-content-start" text={loadError} />}
                {error && <Message severity="error" className="mb-3 w-full justify-content-start" text={error} />}

                {loading && !loadError ? (
                    <div className="flex align-items-center gap-2 text-600">
                        <i className="pi pi-spin pi-spinner" />
                        Chargement de votre profil…
                    </div>
                ) : (
                    <form onSubmit={submit} className="flex flex-column gap-3" style={{ maxWidth: '40rem' }}>
                        <div className="flex flex-column md:flex-row gap-3">
                            <div className="flex-1">
                                <label htmlFor="lastName" className="block text-700 font-medium mb-2">
                                    Nom
                                </label>
                                <InputText id="lastName" autoComplete="family-name" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required maxLength={100} className="w-full" />
                            </div>
                            <div className="flex-1">
                                <label htmlFor="firstName" className="block text-700 font-medium mb-2">
                                    Prénom
                                </label>
                                <InputText id="firstName" autoComplete="given-name" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} required maxLength={100} className="w-full" />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-700 font-medium mb-2">
                                E-mail
                            </label>
                            <InputText id="email" type="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} required maxLength={255} className="w-full" />
                        </div>

                        <div>
                            <label htmlFor="phone" className="block text-700 font-medium mb-2">
                                Téléphone <span className="text-500 font-normal">(facultatif)</span>
                            </label>
                            <InputText id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} maxLength={20} className="w-full" placeholder="06 12 34 56 78" />
                        </div>

                        <div className="flex flex-wrap gap-2 mt-2">
                            <Button type="submit" label="Enregistrer" icon="pi pi-check" loading={busy} />
                            <Button type="button" label="Annuler" icon="pi pi-times" text onClick={() => router.push('/profil')} />
                        </div>
                    </form>
                )}
            </div>
        </RequireRole>
    );
}
