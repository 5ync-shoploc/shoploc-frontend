import type { CurrentUser } from '@/lib/auth/session';
import { apiFetch } from './http';

export interface Commerce {
    id: number;
    name: string;
    address: string;
}

/** Les commerces du commerçant connecté (rôle COMMERCANT). */
export function listMyCommerces(user: CurrentUser): Promise<Commerce[]> {
    return apiFetch<Commerce[]>('/api/commerces/my', user);
}
