import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Category } from '@/lib/api/categories';
import { listProductsByCategory } from '@/lib/api/products';
import { categoryHref } from '@/lib/catalog/categories';

interface CategoryTileProps {
    category: Category;
}

/**
 * Grande tuile d'une catégorie (accueil). Les catégories n'ont pas d'image :
 * on prend celle du premier article de la catégorie, sinon un fond neutre.
 */
export default function CategoryTile({ category }: CategoryTileProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [total, setTotal] = useState<number | null>(null);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        listProductsByCategory(category.id, 0, 1)
            .then((result) => {
                if (cancelled) return;
                setTotal(result.totalElements);
                setImageUrl(result.content[0]?.imageUrl ?? null);
            })
            .catch(() => {
                // pas grave : la tuile reste cliquable, sans image ni compteur
            });
        return () => {
            cancelled = true;
        };
    }, [category.id]);

    const showImage = !!imageUrl && !imageFailed;

    return (
        <Link href={categoryHref(category.id)} className="no-underline block" aria-label={`Voir la catégorie : ${category.label}`}>
            <article className="relative overflow-hidden surface-100 border-round-none" style={{ aspectRatio: '1 / 1' }}>
                {showImage ? (
                    <img src={imageUrl as string} alt="" className="absolute top-0 left-0 w-full h-full" style={{ objectFit: 'cover' }} onError={() => setImageFailed(true)} />
                ) : (
                    <div className="absolute top-0 left-0 w-full h-full flex align-items-center justify-content-center">
                        <i className="pi pi-image text-5xl text-500" aria-hidden="true" />
                    </div>
                )}

                <div className="absolute bottom-0 left-0 w-full p-3 md:p-4 text-white" style={{ background: 'linear-gradient(to top, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0))' }}>
                    <span className="block text-xs uppercase font-bold mb-1 text-200" style={{ letterSpacing: '0.08em' }}>
                        {total === null ? '\u00A0' : `${total} ${total > 1 ? 'articles' : 'article'}`}
                    </span>
                    <h3 className="mt-0 mb-3 uppercase font-black text-2xl md:text-3xl line-height-1 text-white" style={{ letterSpacing: '-0.02em' }}>
                        {category.label}
                    </h3>
                    <span className="inline-flex align-items-center surface-0 text-900 px-3 py-2 text-xs uppercase font-bold" style={{ letterSpacing: '0.06em' }}>
                        Découvrir <i className="pi pi-arrow-right text-xs ml-2" aria-hidden="true" />
                    </span>
                </div>
            </article>
        </Link>
    );
}
