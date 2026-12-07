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

/** Les articles du commerçant connecté (rôle COMMERCANT). */
export function listMyProducts(user: CurrentUser, page: number, size: number): Promise<PageResponse<Product>> {
    return apiFetch<PageResponse<Product>>(`/api/products/my-products?page=${page}&size=${size}`, user);
}

export function getProduct(id: number): Promise<Product> {
    return apiFetch<Product>(`/api/products/${id}`, null);
}
