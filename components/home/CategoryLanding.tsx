'use client';

import React, { useMemo } from 'react';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Skeleton } from 'primereact/skeleton';
import CategoryTile from '@/components/catalog/CategoryTile';
import { pickRandom, useCategories } from '@/lib/catalog/categories';

const FEATURED_COUNT = 4;
const TILE_COLUMNS = 'col-12 md:col-6';

/** Page d'accueil publique : bandeau d'accueil puis une sélection aléatoire de catégories. */
export default function CategoryLanding() {
    const { categories, loading, error, reload } = useCategories();
    // tirage refait seulement quand la liste change, pas à chaque rendu
    const featured = useMemo(() => pickRandom(categories, FEATURED_COUNT), [categories]);

    return (
        <div className="p-3 md:p-5">
            <section className="surface-900 text-white flex flex-column align-items-center justify-content-center text-center px-4 py-8 mb-6" style={{ minHeight: '24rem' }}>
                <span className="block text-xs uppercase font-bold text-300 mb-3" style={{ letterSpacing: '0.12em' }}>
                    Commerces de proximité
                </span>
                <h1 className="m-0 mb-5 text-4xl md:text-7xl font-black uppercase line-height-1 text-white" style={{ letterSpacing: '-0.03em' }}>
                    Le meilleur du commerce local
                </h1>
                <a href="#categories" className="no-underline surface-0 text-900 px-4 py-3 text-xs uppercase font-bold" style={{ letterSpacing: '0.06em' }}>
                    Voir les catégories <i className="pi pi-arrow-down text-xs ml-2" aria-hidden="true" />
                </a>
            </section>

            <section id="categories" style={{ scrollMarginTop: '9rem' }}>
                <div className="flex flex-column md:flex-row md:align-items-end justify-content-between gap-2 pb-4 mb-5 border-bottom-1 surface-border">
                    <div>
                        <span className="block text-xs uppercase font-bold text-500 mb-2" style={{ letterSpacing: '0.12em' }}>
                            Sélection
                        </span>
                        <h2 className="m-0 text-3xl md:text-5xl font-black uppercase line-height-1" style={{ letterSpacing: '-0.03em' }}>
                            Nos catégories
                        </h2>
                    </div>
                    {!loading && !error && categories.length > 0 && (
                        <span className="text-xs uppercase font-bold text-500" style={{ letterSpacing: '0.08em' }}>
                            {categories.length} {categories.length > 1 ? 'catégories' : 'catégorie'}
                        </span>
                    )}
                </div>

                {loading && (
                    <div className="grid row-gap-4" aria-busy="true" aria-label="Chargement des catégories">
                        {Array.from({ length: FEATURED_COUNT }, (_, i) => (
                            <div key={i} className={TILE_COLUMNS}>
                                <div style={{ aspectRatio: '1 / 1' }}>
                                    <Skeleton width="100%" height="100%" className="border-round-none" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && error && (
                    <div className="flex flex-column align-items-start gap-3 py-4">
                        <Message severity="error" className="w-full justify-content-start border-round-none" text={error} />
                        <Button label="Réessayer" icon="pi pi-refresh" className="p-button-outlined border-round-none uppercase font-bold text-xs" onClick={reload} />
                    </div>
                )}

                {!loading && !error && featured.length === 0 && (
                    <div className="flex flex-column align-items-center text-500 py-8 border-1 surface-border">
                        <i className="pi pi-shopping-bag text-5xl mb-3" aria-hidden="true" />
                        <span className="text-sm uppercase font-bold" style={{ letterSpacing: '0.08em' }}>
                            Aucune catégorie pour le moment.
                        </span>
                    </div>
                )}

                {!loading && !error && featured.length > 0 && (
                    <div className="grid row-gap-4">
                        {featured.map((category) => (
                            <div key={category.id} className={TILE_COLUMNS}>
                                <CategoryTile category={category} />
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
