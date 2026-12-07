import React from 'react';
import Link from 'next/link';
import { Tag } from 'primereact/tag';
import { formatPrice } from '@/lib/api/http';
import type { Product } from '@/lib/api/products';
import ProductImage from './ProductImage';

interface ProductCardProps {
    product: Product;
    featured?: boolean;
}

export default function ProductCard({ product, featured = false }: ProductCardProps) {
    return (
        <Link href={`/catalogue/${product.id}`} className="no-underline text-color block h-full" aria-label={`Voir le détail : ${product.name}`}>
            <article
                className={`h-full flex flex-column overflow-hidden transition-all transition-duration-200 ${
                    featured ? 'surface-900 text-white border-round-none' : product.available ? 'surface-ground text-color border-round-none' : 'surface-100 text-500 border-round-none opacity-80'
                }`}
            >
                <ProductImage product={product} height={featured ? '18rem' : '13rem'}>
                    <div className="absolute top-0 left-0 m-2">
                        {product.available ? (
                            <Tag value={featured ? 'À la une' : 'Disponible'} severity={featured ? 'info' : 'success'} className="border-round-none uppercase text-xs font-bold tracking-wider" />
                        ) : (
                            <Tag value="Indisponible" severity="danger" icon="pi pi-ban" className="border-round-none uppercase text-xs font-bold" />
                        )}
                    </div>
                </ProductImage>

                <div className={`flex flex-column flex-grow-1 ${featured ? 'p-4 md:p-5' : 'p-3'}`}>
                    <span className={`text-xs uppercase font-bold mb-1 ${featured ? 'text-300' : 'text-500'}`} style={{ letterSpacing: '0.08em' }}>
                        {featured ? 'Édition mise en avant' : 'Collection'}
                    </span>

                    <h3 className={`mt-0 mb-2 uppercase font-bold ${featured ? 'text-2xl md:text-3xl text-white' : 'text-lg'} ${!featured && !product.available ? 'text-500' : ''}`} style={{ letterSpacing: '-0.02em' }}>
                        {product.name}
                    </h3>

                    <p
                        className={`mt-0 mb-4 flex-grow-1 line-height-3 ${featured ? 'text-200 text-base' : 'text-600 text-sm'}`}
                        style={{
                            display: '-webkit-box',
                            WebkitLineClamp: featured ? 2 : 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                        }}
                    >
                        {product.description}
                    </p>

                    <div className="flex align-items-baseline justify-content-between pt-2 border-top-1 surface-border">
                        <div className={`font-bold ${featured ? 'text-2xl text-white' : 'text-xl'} ${!product.available ? 'text-500 line-through' : ''}`}>{formatPrice(product.price)}</div>

                        <span className={`text-xs uppercase font-bold ${featured ? 'text-white' : 'text-color'}`} style={{ letterSpacing: '0.06em' }}>
                            Découvrir <i className="pi pi-arrow-right text-xs ml-1" aria-hidden="true" />
                        </span>
                    </div>
                </div>
            </article>
        </Link>
    );
}
