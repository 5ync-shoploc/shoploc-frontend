'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import TableSearch, { matchesSearch } from '@/components/common/TableSearch';
import RequireRole from '@/components/auth/RequireRole';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { ApiError, formatDate } from '@/lib/api/http';
import { approveValidation, listPendingValidations, rejectValidation, type Validation } from '@/lib/api/governance';

/** SCRUM-79 : la collectivité valide ou refuse les demandes de commerce des commerçants. */
export default function MerchantValidationsPage() {
    const { user, ready } = useCurrentUser();
    const toast = useRef<Toast>(null);

    const [validations, setValidations] = useState<Validation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    const [rejectTarget, setRejectTarget] = useState<Validation | null>(null);
    const [motif, setMotif] = useState('');
    const [rejecting, setRejecting] = useState(false);

    const load = () => {
        if (!user) return;
        setLoading(true);
        setError(null);
        listPendingValidations(user)
            .then(setValidations)
            .catch((e) => setError(e instanceof ApiError ? e.message : 'Erreur inattendue.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        if (ready) load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready, user?.id]);

    const askApprove = (validation: Validation) => {
        confirmDialog({
            header: 'Valider la demande',
            message: `Créer le commerce « ${validation.nomCommerce} » et valider ce compte commerçant ?`,
            icon: 'pi pi-check-circle',
            acceptLabel: 'Valider',
            rejectLabel: 'Annuler',
            accept: async () => {
                try {
                    await approveValidation(user!, validation.id);
                    setValidations((current) => current.filter((v) => v.id !== validation.id));
                    toast.current?.show({ severity: 'success', summary: 'Commerçant validé', detail: validation.nomCommerce });
                } catch (e) {
                    toast.current?.show({ severity: 'error', summary: 'Validation impossible', detail: e instanceof ApiError ? e.message : 'Erreur inattendue.', life: 6000 });
                }
            }
        });
    };

    const openReject = (validation: Validation) => {
        setRejectTarget(validation);
        setMotif('');
    };

    const submitReject = async () => {
        if (!rejectTarget || !motif.trim()) return;
        setRejecting(true);
        try {
            await rejectValidation(user!, rejectTarget.id, motif.trim());
            setValidations((current) => current.filter((v) => v.id !== rejectTarget.id));
            toast.current?.show({ severity: 'success', summary: 'Demande refusée', detail: rejectTarget.nomCommerce });
            setRejectTarget(null);
        } catch (e) {
            toast.current?.show({ severity: 'error', summary: 'Refus impossible', detail: e instanceof ApiError ? e.message : 'Erreur inattendue.', life: 6000 });
        } finally {
            setRejecting(false);
        }
    };

    const actionsTemplate = (validation: Validation) => (
        <div className="flex justify-content-end gap-1">
            <Button icon="pi pi-check" rounded text severity="success" aria-label={`Valider ${validation.nomCommerce}`} tooltip="Valider" tooltipOptions={{ position: 'left' }} onClick={() => askApprove(validation)} />
            <Button icon="pi pi-times" rounded text severity="danger" aria-label={`Refuser ${validation.nomCommerce}`} tooltip="Refuser" tooltipOptions={{ position: 'left' }} onClick={() => openReject(validation)} />
        </div>
    );

    return (
        <RequireRole role="COLLECTIVITE">
            <div className="card">
                <Toast ref={toast} />
                <ConfirmDialog />
                <div className="flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <h5 className="m-0">Comptes commerçants à valider</h5>
                    <TableSearch value={search} onChange={setSearch} placeholder="Nom, adresse…" />
                </div>

                {error && <Message severity="error" className="mb-3 w-full justify-content-start" text={error} />}

                <DataTable
                    value={validations.filter((v) => matchesSearch(search, [v.nomCommerce, v.adresseCommerce]))}
                    dataKey="id"
                    loading={loading}
                    emptyMessage={search ? 'Aucune demande ne correspond à la recherche.' : "Aucune demande en attente pour l'instant."}
                    rowHover
                    responsiveLayout="scroll"
                >
                    <Column field="nomCommerce" header="Commerce" />
                    <Column field="adresseCommerce" header="Adresse" />
                    <Column header="Téléphone" body={(v: Validation) => v.telephoneCommerce ?? '—'} />
                    <Column header="Demandé le" body={(v: Validation) => formatDate(v.dateDemande)} />
                    <Column body={actionsTemplate} style={{ width: '7rem' }} />
                </DataTable>
            </div>

            <Dialog header="Refuser la demande" visible={rejectTarget !== null} onHide={() => setRejectTarget(null)} style={{ width: '28rem' }} modal>
                <div className="flex flex-column gap-3">
                    <p className="m-0">
                        Refuser la demande de <strong>{rejectTarget?.nomCommerce}</strong> ?
                    </p>
                    <div>
                        <label htmlFor="motif" className="block text-700 font-medium mb-2">
                            Motif du refus
                        </label>
                        <InputTextarea id="motif" value={motif} onChange={(e) => setMotif(e.target.value)} rows={3} required className="w-full" />
                    </div>
                    <div className="flex justify-content-end gap-2">
                        <Button type="button" label="Annuler" text onClick={() => setRejectTarget(null)} />
                        <Button type="button" label="Refuser" severity="danger" icon="pi pi-times" loading={rejecting} disabled={!motif.trim()} onClick={submitReject} />
                    </div>
                </div>
            </Dialog>
        </RequireRole>
    );
}
