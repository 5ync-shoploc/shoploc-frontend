'use client';

import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Paginator, type PaginatorPageChangeEvent } from 'primereact/paginator';
import { Skeleton } from 'primereact/skeleton';
import ProductCard from '@/components/catalog/ProductCard';
import { getCategory } from '@/lib/api/categories';
import { ApiError } from '@/lib/api/http';
import { listProducts, listProductsByCategory, type PageResponse, type Product } from '@/lib/api/products';

const PAGE_SIZE = 12;

const COLUMN_CLASSES = 'col-12 sm:col-6 lg:col-4 xl:col-3';

export default function CataloguePage() {
    return (
        <Suspense fallback={null}>
            <CatalogueRoute />
        </Suspense>
    );
}

/** Lit la catégorie dans l'URL (/catalogue?categorie=3). Sans paramètre : tous les articles. */
function CatalogueRoute() {
    const searchParams = useSearchParams();
    const raw = searchParams.get('categorie');
    const categoryId = raw && /^\d+$/.test(raw) ? Number(raw) : null;
    // key : changer de catégorie remonte le contenu, qui repart donc de la page 0
    return <CatalogueContent key={categoryId ?? 'all'} categoryId={categoryId} />;
}

function CatalogueContent({ categoryId }: { categoryId: number | null }) {
    const [page, setPage] = useState(0);
    const [data, setData] = useState<PageResponse<Product> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [categoryLabel, setCategoryLabel] = useState<string | null>(null);

    useEffect(() => {
        if (categoryId === null) return;
        let cancelled = false;
        getCategory(categoryId)
            .then((category) => !cancelled && setCategoryLabel(category.label))
            .catch(() => {
                // pas grave : l'erreur éventuelle (catégorie inconnue) est affichée par le chargement des articles
            });
        return () => {
            cancelled = true;
        };
    }, [categoryId]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);
        const request = categoryId === null ? listProducts(page, PAGE_SIZE) : listProductsByCategory(categoryId, page, PAGE_SIZE);
        request
            .then((result) => {
                if (cancelled) return;
                if (result.empty && page > 0) {
                    setPage(Math.max(result.totalPages - 1, 0));
                    return;
                }
                setData(result);
                setLoading(false);
            })
            .catch((e) => {
                if (cancelled) return;
                setError(e instanceof ApiError ? e.message : 'Erreur inattendue.');
                setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [categoryId, page, reloadKey]);

    const onPageChange = (e: PaginatorPageChangeEvent) => {
        setPage(e.page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const products = data?.content ?? [];

    return (
        <div className="p-3 md:p-5">
            <div className="flex flex-column md:flex-row md:align-items-end justify-content-between gap-2 pb-4 mb-5 border-bottom-1 surface-border">
                <div>
                    <span
                        className="block text-xs uppercase font-bold text-500 mb-2"
                        style={{ letterSpacing: '0.12em' }}
                    >
                        {categoryId === null ? 'Sélection & Nouveautés' : 'Catégorie'}
                    </span>
                    <h1
                        className="m-0 text-3xl md:text-5xl font-black uppercase line-height-1"
                        style={{ letterSpacing: '-0.03em' }}
                    >
                        {categoryId === null ? 'Catalogue' : categoryLabel ?? '\u00A0'}
                    </h1>
                </div>
                {!loading && !error && data && (
                    <span
                        className="text-xs uppercase font-bold text-500"
                        style={{ letterSpacing: '0.08em' }}
                    >
                        {data.totalElements} {data.totalElements > 1 ? 'articles' : 'article'}
                    </span>
                )}
            </div>

            {loading && (
                <div className="grid row-gap-4" aria-busy="true" aria-label="Chargement du catalogue">
                    {Array.from({ length: PAGE_SIZE }, (_, i) => (
                        <div key={i} className={i < 2 ? 'col-12 md:col-6' : COLUMN_CLASSES}>
                            <Skeleton height={i < 2 ? '26rem' : '21rem'} className="border-round-none" />
                        </div>
                    ))}
                </div>
            )}

            {!loading && error && (
                <div className="flex flex-column align-items-start gap-3 py-4">
                    <Message severity="error" className="w-full justify-content-start border-round-none" text={error} />
                    <Button
                        label="Réessayer"
                        icon="pi pi-refresh"
                        className="p-button-outlined border-round-none uppercase font-bold text-xs"
                        onClick={() => setReloadKey((k) => k + 1)}
                    />
                </div>
            )}

            {!loading && !error && products.length === 0 && (
                <div className="flex flex-column align-items-center text-500 py-8 border-1 surface-border">
                    <i className="pi pi-shopping-bag text-5xl mb-3" aria-hidden="true" />
                    <span className="text-sm uppercase font-bold" style={{ letterSpacing: '0.08em' }}>
                        {categoryId === null ? 'Aucun article dans le catalogue pour le moment.' : 'Aucun article dans cette catégorie pour le moment.'}
                    </span>
                </div>
            )}

            {!loading && !error && products.length > 0 && data && (
                <>
                    <div className="grid row-gap-5">
                        {products.map((product, index) => {
                            const isFeatured = index < 2;
                            return (
                                <div
                                    key={product.id}
                                    className={isFeatured ? 'col-12 md:col-6' : COLUMN_CLASSES}
                                >
                                    <ProductCard product={product} featured={isFeatured} />
                                </div>
                            );
                        })}
                    </div>
                    {data.totalElements > PAGE_SIZE && (
                        <div className="mt-6 pt-4 border-top-1 surface-border">
                            <Paginator
                                first={page * PAGE_SIZE}
                                rows={PAGE_SIZE}
                                totalRecords={data.totalElements}
                                onPageChange={onPageChange}
                                template="PrevPageLink PageLinks NextPageLink"
                                className="border-noround justify-content-center"
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
