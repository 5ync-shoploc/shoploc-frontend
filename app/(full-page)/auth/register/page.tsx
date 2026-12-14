'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Message } from 'primereact/message';
import { Password } from 'primereact/password';
import { InputText } from 'primereact/inputtext';
import AuthCard from '@/components/auth/AuthCard';
import { useAuthForm } from '@/lib/auth/useAuthForm';
import { register } from '@/lib/api/auth';
import { createValidation } from '@/lib/api/governance';
import type { Role } from '@/lib/auth/session';

// La Collectivité (super admin de ShopLoc) ne s'inscrit pas : son compte est créé depuis Keycloak.
const ROLE_OPTIONS: { label: string; value: Role }[] = [
    { label: 'Client', value: 'CLIENT' },
    { label: 'Commerçant', value: 'COMMERCANT' }
];

const RegisterPage = () => {
    const router = useRouter();

    const [lastName, setLastName] = useState('');
    const [firstName, setFirstName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<Role>('CLIENT');
    const [nomCommerce, setNomCommerce] = useState('');
    const [adresseCommerce, setAdresseCommerce] = useState('');
    const [telephoneCommerce, setTelephoneCommerce] = useState('');

    const { error, busy, submit } = useAuthForm(async () => {
        const created = await register({ lastName, firstName, email, password, role });
        if (role === 'COMMERCANT') {
            // SCRUM-79 : demande de validation du commerce créée automatiquement, avant toute connexion
            // (le compte n'a pas encore de jeton : les en-têtes de confiance suffisent côté governance-service).
            await createValidation(
                { id: created.id, role: created.role, label: created.email },
                { nomCommerce, adresseCommerce, telephoneCommerce: telephoneCommerce.trim() ? telephoneCommerce.trim() : null }
            );
        }
        router.push('/auth/login?inscrit=1');
    });

    return (
        <AuthCard
            title="Créer un compte"
            footer={
                <>
                    Déjà inscrit ?{' '}
                    <Link href="/auth/login" className="font-medium">
                        Se connecter
                    </Link>
                </>
            }
        >
            <form onSubmit={submit} className="flex flex-column gap-3">
                {error && <Message severity="error" className="w-full justify-content-start" text={error} />}

                <div className="flex gap-3">
                    <div className="flex-1">
                        <label htmlFor="lastName" className="block text-700 font-medium mb-2">
                            Nom
                        </label>
                        <InputText id="lastName" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} required className="w-full" />
                    </div>
                    <div className="flex-1">
                        <label htmlFor="firstName" className="block text-700 font-medium mb-2">
                            Prénom
                        </label>
                        <InputText id="firstName" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className="w-full" />
                    </div>
                </div>

                <div>
                    <label htmlFor="email" className="block text-700 font-medium mb-2">
                        E-mail
                    </label>
                    <InputText id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full" />
                </div>

                <div>
                    <label htmlFor="password" className="block text-700 font-medium mb-2">
                        Mot de passe
                    </label>
                    <Password inputId="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} toggleMask minLength={8} required className="w-full" inputClassName="w-full" />
                    <small className="text-500">8 caractères minimum.</small>
                </div>

                <div>
                    <label htmlFor="role" className="block text-700 font-medium mb-2">
                        Je suis
                    </label>
                    <Dropdown inputId="role" value={role} options={ROLE_OPTIONS} onChange={(e) => setRole(e.value)} className="w-full" />
                </div>

                {role === 'COMMERCANT' && (
                    <>
                        <div>
                            <label htmlFor="nomCommerce" className="block text-700 font-medium mb-2">
                                Nom du commerce
                            </label>
                            <InputText id="nomCommerce" value={nomCommerce} onChange={(e) => setNomCommerce(e.target.value)} required className="w-full" />
                        </div>
                        <div>
                            <label htmlFor="adresseCommerce" className="block text-700 font-medium mb-2">
                                Adresse du commerce
                            </label>
                            <InputText id="adresseCommerce" value={adresseCommerce} onChange={(e) => setAdresseCommerce(e.target.value)} required className="w-full" />
                        </div>
                        <div>
                            <label htmlFor="telephoneCommerce" className="block text-700 font-medium mb-2">
                                Téléphone du commerce <span className="text-500 font-normal">(facultatif)</span>
                            </label>
                            <InputText id="telephoneCommerce" type="tel" value={telephoneCommerce} onChange={(e) => setTelephoneCommerce(e.target.value)} className="w-full" placeholder="06 12 34 56 78" />
                        </div>
                        <small className="text-500">Votre commerce sera soumis à la validation de la collectivité avant d&apos;apparaître dans le catalogue.</small>
                    </>
                )}

                <Button type="submit" label="Créer mon compte" className="w-full mt-2" loading={busy} />
            </form>
        </AuthCard>
    );
};

export default RegisterPage;
