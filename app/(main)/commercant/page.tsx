'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import TableSearch, { matchesSearch } from '@/components/common/TableSearch';
import RequireRole from '@/components/auth/RequireRole';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { useAuthForm } from '@/lib/auth/useAuthForm';
import { ApiError, formatPrice } from '@/lib/api/http';
import { listMyCommerces, type Commerce } from '@/lib/api/commerces';
import { listCategories, type Category } from '@/lib/api/categories';
import { createProduct, deleteProduct, listMyProducts, updateProduct, type MerchantProduct, type ProductFormValues } from '@/lib/api/products';
import { getMyValidation, type Validation } from '@/lib/api/governance';

interface ArticleForm {
    name: string;
    description: string;
    price: number | null;
    stock: number | null;
    alertThreshold: number | null;
    imageUrl: string;
    categoryId: number | null;
    commerceId: number | null;
}

const EMPTY_FORM: ArticleForm = { name: '', description: '', price: null, stock: null, alertThreshold: 0, imageUrl: '', categoryId: null, commerceId: null };

/** SCRUM-77 : le commerçant gère ses articles (voir, ajouter, modifier, supprimer). */
export default function MerchantArticlesPage() {
    const { user, ready } = useCurrentUser();
    const toast = useRef<Toast>(null);

    const [commerces, setCommerces] = useState<Commerce[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [products, setProducts] = useState<MerchantProduct[]>([]);
    const [validation, setValidation] = useState<Validation | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    const [dialogVisible, setDialogVisible] = useState(false);
    const [editing, setEditing] = useState<MerchantProduct | null>(null);
    const [form, setForm] = useState<ArticleForm>(EMPTY_FORM);

    const load = () => {
        if (!user) return;
        setLoading(true);
        setError(null);
        Promise.all([listMyProducts(user, 0, 200), listMyCommerces(user), listCategories()])
            .then(([productsPage, myCommerces, allCategories]) => {
                setProducts(productsPage.content);
                setCommerces(myCommerces);
                setCategories(allCategories);
                // Pas (encore) de commerce : on va voir où en est la demande de validation (SCRUM-79).
                if (myCommerces.length === 0) {
                    getMyValidation(user)
                        .then(setValidation)
                        .catch(() => setValidation(null));
                }
            })
            .catch((e) => setError(e instanceof ApiError ? e.message : 'Erreur inattendue.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        if (ready) load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, user?.id]);

    const openCreate = () => {
        setEditing(null);
        setForm({ ...EMPTY_FORM, commerceId: commerces[0]?.id ?? null });
        setDialogVisible(true);
    };

    const openEdit = (product: MerchantProduct) => {
        setEditing(product);
        setForm({
            name: product.name,
            description: product.description,
            price: product.price,
            stock: product.stock,
            alertThreshold: product.alertThreshold,
            imageUrl: product.imageUrl ?? '',
            categoryId: product.category.id,
            commerceId: product.commerce.id
        });
        setDialogVisible(true);
    };

    const { error: formError, busy, submit } = useAuthForm(async () => {
        const values: ProductFormValues = {
            name: form.name.trim(),
            description: form.description.trim(),
            price: form.price as number,
            stock: form.stock as number,
            alertThreshold: form.alertThreshold ?? 0,
            imageUrl: form.imageUrl.trim() ? form.imageUrl.trim() : null,
            categoryId: form.categoryId as number,
            commerceId: form.commerceId as number
        };

        const saved = editing ? await updateProduct(user!, editing.id, values) : await createProduct(user!, values);

        setProducts((current) => (editing ? current.map((p) => (p.id === saved.id ? saved : p)) : [...current, saved]));
        setDialogVisible(false);
        toast.current?.show({ severity: 'success', summary: editing ? 'Article modifié' : 'Article créé', detail: saved.name });
    });

    const askDelete = (product: MerchantProduct) => {
        confirmDialog({
            header: "Supprimer l'article",
            message: `Supprimer « ${product.name} » ? Il ne sera plus visible dans le catalogue.`,
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Supprimer',
            rejectLabel: 'Garder',
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await deleteProduct(user!, product.id);
                    setProducts((current) => current.map((p) => (p.id === product.id ? { ...p, active: false } : p)));
                    toast.current?.show({ severity: 'success', summary: 'Article supprimé', detail: product.name });
                } catch (e) {
                    toast.current?.show({ severity: 'error', summary: 'Suppression impossible', detail: e instanceof ApiError ? e.message : 'Erreur inattendue.', life: 6000 });
                }
            }
        });
    };

    const statusTag = (product: MerchantProduct) => {
        if (!product.active) {
            return <span className="inline-flex align-items-center gap-2 px-2 py-1 border-round-2xl text-sm font-medium white-space-nowrap bg-gray-100 text-gray-600">Supprimé</span>;
        }
        if (product.stock <= product.alertThreshold) {
            return <span className="inline-flex align-items-center gap-2 px-2 py-1 border-round-2xl text-sm font-medium white-space-nowrap bg-orange-50 text-orange-700">Stock faible</span>;
        }
        return <span className="inline-flex align-items-center gap-2 px-2 py-1 border-round-2xl text-sm font-medium white-space-nowrap bg-green-50 text-green-700">En ligne</span>;
    };

    const actionsTemplate = (product: MerchantProduct) => (
        <div className="flex justify-content-end gap-1">
            <Button icon="pi pi-pencil" rounded text aria-label={`Modifier ${product.name}`} onClick={() => openEdit(product)} />
            <Button icon="pi pi-trash" rounded text severity="danger" aria-label={`Supprimer ${product.name}`} disabled={!product.active} onClick={() => askDelete(product)} />
        </div>
    );

    const formValid = form.name.trim() && form.description.trim() && form.price && form.price > 0 && form.stock !== null && form.stock >= 0 && form.categoryId && form.commerceId;

    return (
        <RequireRole role="COMMERCANT">
            <div className="card">
                <Toast ref={toast} />
                <ConfirmDialog />
                <div className="flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <h5 className="m-0">Mes articles</h5>
                    <div className="flex align-items-center gap-2">
                        <TableSearch value={search} onChange={setSearch} placeholder="Nom, catégorie…" />
                        <Button label="Ajouter un article" icon="pi pi-plus" onClick={openCreate} disabled={commerces.length === 0} />
                    </div>
                </div>

                {error && <Message severity="error" className="mb-3 w-full justify-content-start" text={error} />}
                {!loading && !error && commerces.length === 0 && (
                    <Message
                        severity={validation?.statut === 'REFUSEE' ? 'error' : 'warn'}
                        className="mb-3 w-full justify-content-start"
                        text={
                            validation?.statut === 'EN_ATTENTE'
                                ? `Votre demande de validation pour « ${validation.nomCommerce} » est en cours de traitement par la collectivité.`
                                : validation?.statut === 'REFUSEE'
                                  ? `Votre demande de validation a été refusée${validation.motifRefus ? ` : ${validation.motifRefus}` : '.'}`
                                  : 'Aucun commerce associé à votre compte : contactez un administrateur.'
                        }
                    />
                )}

                <DataTable
                    value={products.filter((p) => matchesSearch(search, [p.name, p.category.label]))}
                    dataKey="id"
                    loading={loading}
                    emptyMessage={search ? 'Aucun article ne correspond à la recherche.' : "Aucun article pour l'instant."}
                    rowHover
                    responsiveLayout="scroll"
                >
                    <Column field="name" header="Nom" />
                    <Column header="Catégorie" body={(p: MerchantProduct) => p.category.label} />
                    <Column header="Prix" body={(p: MerchantProduct) => formatPrice(p.price)} />
                    <Column field="stock" header="Stock" />
                    <Column header="Statut" body={statusTag} />
                    <Column body={actionsTemplate} style={{ width: '7rem' }} />
                </DataTable>
            </div>

            <Dialog header={editing ? "Modifier l'article" : 'Ajouter un article'} visible={dialogVisible} onHide={() => setDialogVisible(false)} style={{ width: '32rem' }} modal>
                <form onSubmit={submit} className="flex flex-column gap-3">
                    {formError && <Message severity="error" className="w-full justify-content-start" text={formError} />}

                    <div>
                        <label htmlFor="name" className="block text-700 font-medium mb-2">
                            Nom
                        </label>
                        <InputText id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={255} className="w-full" />
                    </div>

                    <div>
                        <label htmlFor="description" className="block text-700 font-medium mb-2">
                            Description
                        </label>
                        <InputTextarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={3} maxLength={1000} className="w-full" />
                    </div>

                    <div className="flex gap-3">
                        <div className="flex-1">
                            <label htmlFor="price" className="block text-700 font-medium mb-2">
                                Prix (€)
                            </label>
                            <InputNumber inputId="price" value={form.price} onValueChange={(e) => setForm({ ...form, price: e.value ?? null })} mode="currency" currency="EUR" locale="fr-FR" min={0.01} className="w-full" />
                        </div>
                        <div className="flex-1">
                            <label htmlFor="stock" className="block text-700 font-medium mb-2">
                                Stock
                            </label>
                            <InputNumber inputId="stock" value={form.stock} onValueChange={(e) => setForm({ ...form, stock: e.value ?? null })} min={0} className="w-full" />
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <div className="flex-1">
                            <label htmlFor="category" className="block text-700 font-medium mb-2">
                                Catégorie
                            </label>
                            <Dropdown inputId="category" value={form.categoryId} options={categories} optionLabel="label" optionValue="id" onChange={(e) => setForm({ ...form, categoryId: e.value })} placeholder="Choisir…" className="w-full" />
                        </div>
                        <div className="flex-1">
                            <label htmlFor="alertThreshold" className="block text-700 font-medium mb-2">
                                Seuil d&apos;alerte
                            </label>
                            <InputNumber inputId="alertThreshold" value={form.alertThreshold} onValueChange={(e) => setForm({ ...form, alertThreshold: e.value ?? 0 })} min={0} className="w-full" />
                        </div>
                    </div>

                    {!editing && commerces.length > 1 && (
                        <div>
                            <label htmlFor="commerce" className="block text-700 font-medium mb-2">
                                Commerce
                            </label>
                            <Dropdown inputId="commerce" value={form.commerceId} options={commerces} optionLabel="name" optionValue="id" onChange={(e) => setForm({ ...form, commerceId: e.value })} className="w-full" />
                        </div>
                    )}

                    <div>
                        <label htmlFor="imageUrl" className="block text-700 font-medium mb-2">
                            Image <span className="text-500 font-normal">(URL, facultatif)</span>
                        </label>
                        <InputText id="imageUrl" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full" placeholder="https://…" />
                    </div>

                    <div className="flex justify-content-end gap-2 mt-2">
                        <Button type="button" label="Annuler" text onClick={() => setDialogVisible(false)} />
                        <Button type="submit" label="Enregistrer" icon="pi pi-check" loading={busy} disabled={!formValid} />
                    </div>
                </form>
            </Dialog>
        </RequireRole>
    );
}
