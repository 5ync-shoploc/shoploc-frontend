'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Password } from 'primereact/password';
import RequireRole from '@/components/auth/RequireRole';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { changePassword } from '@/lib/api/profile';
import { ApiError } from '@/lib/api/http';

/** RG04 : changement du mot de passe, avec vérification de l'ancien et retour succès/échec. */
export default function ChangePasswordPage() {
    const { user } = useCurrentUser();
    const router = useRouter();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [busy, setBusy] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (newPassword !== confirmPassword) {
            setError('Les deux nouveaux mots de passe ne correspondent pas.');
            return;
        }

        setBusy(true);
        try {
            await changePassword(user, { currentPassword, newPassword });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setSuccess(true);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Erreur inattendue.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <RequireRole>
            <div className="card">
                <div className="flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                    <h5 className="m-0">Changer mon mot de passe</h5>
                    <Button label="Retour à mon profil" icon="pi pi-arrow-left" text onClick={() => router.push('/profil')} />
                </div>

                {success && <Message severity="success" className="mb-3 w-full justify-content-start" text="Votre mot de passe a bien été modifié." />}
                {error && <Message severity="error" className="mb-3 w-full justify-content-start" text={error} />}

                <form onSubmit={submit} className="flex flex-column gap-3" style={{ maxWidth: '32rem' }}>
                    <div>
                        <label htmlFor="currentPassword" className="block text-700 font-medium mb-2">
                            Mot de passe actuel
                        </label>
                        <Password
                            inputId="currentPassword"
                            autoComplete="current-password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            feedback={false}
                            toggleMask
                            required
                            className="w-full"
                            inputClassName="w-full"
                        />
                    </div>

                    <div>
                        <label htmlFor="newPassword" className="block text-700 font-medium mb-2">
                            Nouveau mot de passe
                        </label>
                        <Password
                            inputId="newPassword"
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            toggleMask
                            minLength={8}
                            required
                            className="w-full"
                            inputClassName="w-full"
                        />
                        <small className="text-500">8 caractères minimum.</small>
                    </div>

                    <div>
                        <label htmlFor="confirmPassword" className="block text-700 font-medium mb-2">
                            Confirmer le nouveau mot de passe
                        </label>
                        <Password
                            inputId="confirmPassword"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            feedback={false}
                            toggleMask
                            minLength={8}
                            required
                            className="w-full"
                            inputClassName="w-full"
                        />
                    </div>

                    <Button type="submit" label="Changer mon mot de passe" icon="pi pi-key" className="mt-2 align-self-start" loading={busy} />
                </form>
            </div>
        </RequireRole>
    );
}
