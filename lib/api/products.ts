import type { CurrentUser } from '@/lib/auth/session';
import { apiFetch } from './http';

export interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    imageUrl: string | null;
    available: boolean;
    commerceId: number | null;
    categoryId: number | null;
}

export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export function listProducts(page: number, size: number): Promise<PageResponse<Product>> {
    return apiFetch<PageResponse<Product>>(`/api/products?page=${page}&size=${size}&sort=name,asc`, null);
}

/** Les articles actifs d'une seule catégorie. */
export function listProductsByCategory(categoryId: number, page: number, size: number): Promise<PageResponse<Product>> {
    return apiFetch<PageResponse<Product>>(`/api/products/categories/${categoryId}/products?page=${page}&size=${size}&sort=name,asc`, null);
}

export function getProduct(id: number): Promise<Product> {
    return apiFetch<Product>(`/api/products/${id}`, null);
}

/** Un article tel que renvoyé au commerçant propriétaire (stock exact, commerce et catégorie imbriqués). */
export interface MerchantProduct {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    alertThreshold: number;
    imageUrl: string | null;
    active: boolean;
    commerce: { id: number; name: string };
    category: { id: number; label: string };
}

/** Les articles du commerçant connecté (rôle COMMERCANT). */
export function listMyProducts(user: CurrentUser, page: number, size: number): Promise<PageResponse<MerchantProduct>> {
    return apiFetch<PageResponse<MerchantProduct>>(`/api/products/my-products?page=${page}&size=${size}`, user);
}

export interface ProductFormValues {
    name: string;
    description: string;
    price: number;
    stock: number;
    imageUrl: string | null;
    alertThreshold: number;
    commerceId: number;
    categoryId: number;
}

/** Créer un article (rôle COMMERCANT, commerce doit lui appartenir). */
export function createProduct(user: CurrentUser, values: ProductFormValues): Promise<MerchantProduct> {
    return apiFetch<MerchantProduct>('/api/products', user, { method: 'POST', body: JSON.stringify(values) });
}

/** Modifier un article (rôle COMMERCANT, doit lui appartenir). */
export function updateProduct(user: CurrentUser, id: number, values: Omit<ProductFormValues, 'commerceId'>): Promise<MerchantProduct> {
    return apiFetch<MerchantProduct>(`/api/products/${id}`, user, { method: 'PUT', body: JSON.stringify(values) });
}

/** Supprimer un article (suppression logique : passe en inactif). */
export function deleteProduct(user: CurrentUser, id: number): Promise<void> {
    return apiFetch<void>(`/api/products/${id}`, user, { method: 'DELETE' });
}
