import { useEffect, useState } from 'react';
import { ApiError } from '@/lib/api/http';
import { listCategories, type Category } from '@/lib/api/categories';

/** Lien vers le catalogue d'une seule catégorie. */
export function categoryHref(categoryId: number): string {
    return `/catalogue?categorie=${categoryId}`;
}

/** `count` éléments tirés au hasard (Fisher-Yates), sans modifier le tableau d'origine. */
export function pickRandom<T>(items: T[], count: number): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
}

export function useCategories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);
        listCategories()
            .then((result) => {
                if (cancelled) return;
                setCategories(result);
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
    }, [reloadKey]);

    return { categories, loading, error, reload: () => setReloadKey((k) => k + 1) };
}
