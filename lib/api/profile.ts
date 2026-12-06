import type { CurrentUser, Role } from '@/lib/auth/CurrentUserContext';
import { apiFetch } from './http';

export interface ProfileResponse {
    id: string;
    lastName: string;
    firstName: string;
    email: string;
    phone: string | null;
    role: Role;
}

export interface UpdateProfileRequest {
    lastName: string;
    firstName: string;
    email: string;
    phone: string | null;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

const MY_PROFILE = '/api/identity/users/me';

/** US 1.3 : mon profil (nom, prénom, e-mail, téléphone). */
export function getMyProfile(user: CurrentUser | null): Promise<ProfileResponse> {
    return apiFetch<ProfileResponse>(MY_PROFILE, user);
}

/** US 1.3 : enregistre les informations personnelles du compte. */
export function updateMyProfile(user: CurrentUser | null, request: UpdateProfileRequest): Promise<ProfileResponse> {
    return apiFetch<ProfileResponse>(MY_PROFILE, user, { method: 'PUT', body: JSON.stringify(request) });
}

/** Change le mot de passe après vérification du mot de passe actuel (réponse 204 sans contenu). */
export function changePassword(user: CurrentUser | null, request: ChangePasswordRequest): Promise<void> {
    return apiFetch<void>(`${MY_PROFILE}/password`, user, { method: 'PUT', body: JSON.stringify(request) });
}
