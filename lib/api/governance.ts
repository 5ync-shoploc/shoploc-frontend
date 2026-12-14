import type { CurrentUser } from '@/lib/auth/session';
import { apiFetch } from './http';

export type StatutValidation = 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE';

export interface Validation {
    id: number;
    idCommercant: string;
    nomCommerce: string;
    adresseCommerce: string;
    telephoneCommerce: string | null;
    statut: StatutValidation;
    dateDemande: string;
    dateDecision: string | null;
    motifRefus: string | null;
}

export interface CreateValidationRequest {
    nomCommerce: string;
    adresseCommerce: string;
    telephoneCommerce: string | null;
}

/** SCRUM-79 : demande de validation créée juste après l'inscription d'un commerçant. */
export function createValidation(user: CurrentUser, request: CreateValidationRequest): Promise<Validation> {
    return apiFetch<Validation>('/api/governance/validations', user, { method: 'POST', body: JSON.stringify(request) });
}

/** Le commerçant consulte l'état de sa dernière demande. 404 si aucune. */
export function getMyValidation(user: CurrentUser): Promise<Validation> {
    return apiFetch<Validation>('/api/governance/validations/me', user);
}

/** La collectivité consulte les demandes en attente. */
export function listPendingValidations(user: CurrentUser): Promise<Validation[]> {
    return apiFetch<Validation[]>('/api/governance/validations', user);
}

/** La collectivité valide une demande : le commerce est créé chez catalog-service. */
export function approveValidation(user: CurrentUser, id: number): Promise<Validation> {
    return apiFetch<Validation>(`/api/governance/validations/${id}/valider`, user, { method: 'PUT' });
}

/** La collectivité refuse une demande avec un motif. */
export function rejectValidation(user: CurrentUser, id: number, motif: string): Promise<Validation> {
    return apiFetch<Validation>(`/api/governance/validations/${id}/refuser`, user, { method: 'PUT', body: JSON.stringify({ motif }) });
}
