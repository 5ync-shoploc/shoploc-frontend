import { apiFetch } from './http';

export interface Category {
    id: number;
    label: string;
}

let categoriesCache: Promise<Category[]> | null = null;

/**
 * Toutes les catégories. Le résultat est mis en cache pour la session : la topbar et
 * l'accueil l'utilisent en même temps, inutile de rappeler l'API. Un échec n'est pas mis en cache.
 */
export function listCategories(): Promise<Category[]> {
    if (!categoriesCache) {
        categoriesCache = apiFetch<Category[]>('/api/products/categories', null).catch((e) => {
            categoriesCache = null;
            throw e;
        });
    }
    return categoriesCache;
}

export function getCategory(id: number): Promise<Category> {
    return apiFetch<Category>(`/api/products/categories/${id}`, null);
}
