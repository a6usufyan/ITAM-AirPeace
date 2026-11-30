import { useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertTriangle,
    ChevronLeft,
    Pencil,
    UserPlus,
} from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import type { RequestTimelineStep } from '../../types/asset';
import {
    AssetConditionBadge,
    AssetStatusBadge,
} from './AssetStatusBadge';
import RequestTimeline from '../ui/RequestTimeline';

function QrCodeMiniSvg() {
    return (
        <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
        >
            <rect
                x="2"
                y="2"
                width="8"
                height="8"
                rx="1"
                stroke="#111827"
                strokeWidth="1.8"
            />
            <rect x="4.6" y="4.6" width="2.8" height="2.8" fill="#111827" />
            <rect
                x="18"
                y="2"
                width="8"
                height="8"
                rx="1"
                stroke="#111827"
                strokeWidth="1.8"
            />
            <rect x="20.6" y="4.6" width="2.8" height="2.8" fill="#111827" />
            <rect
                x="2"
                y="18"
                width="8"
                height="8"
                rx="1"
                stroke="#111827"
                strokeWidth="1.8"
            />
            <rect x="4.6" y="20.6" width="2.8" height="2.8" fill="#111827" />
            <rect x="12.5" y="2.5" width="2.2" height="2.2" fill="#111827" />
            <rect x="12.5" y="7" width="2.2" height="2.2" fill="#111827" />
            <rect x="12.5" y="12.5" width="3" height="3" fill="#111827" />
            <rect x="18" y="12.5" width="2.5" height="2.5" fill="#111827" />
            <rect x="23" y="12.5" width="2.5" height="2.5" fill="#111827" />
            <rect x="12.5" y="18" width="2.5" height="2.5" fill="#111827" />
            <rect x="18" y="18" width="2.5" height="2.5" fill="#111827" />
            <rect x="23" y="18" width="2.5" height="2.5" fill="#111827" />
            <rect x="15.2" y="22.8" width="2.5" height="2.5" fill="#111827" />
            <rect x="20.5" y="22.8" width="5" height="2.5" fill="#111827" />
        </svg>
    );
}

export default function AdminAssetDetailDrawer() {
    const {
        activeRole,
        selectedAdminAsset,
        closeAdminAssetDetail,
        openEditAsset,
        openNewAssignment,
        openReportFault,
        retireAsset,
        assignments,
    } = useStaffWorkspace();

    const isAdmin = activeRole === 'Admin';

    const dialogRef = useRef<HTMLDialogElement>(null);
    const [confirmingEol, setConfirmingEol] = useState(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (selectedAdminAsset && !dialog.open) {
            dialog.showModal();
        } else if (!selectedAdminAsset && dialog.open) {
            dialog.close();
        }
    }, [selectedAdminAsset]);

    useEffect(() => {
        setConfirmingEol(false);
    }, [selectedAdminAsset?.id]);

    const historySteps: RequestTimelineStep[] = useMemo(() => {
        if (!selectedAdminAsset) return [];
        const matched = assignments.filter(
            (rec) =>
                rec.serialNo === selectedAdminAsset.serialNo ||
                rec.assetName.toLowerCase() ===
                    selectedAdminAsset.name.toLowerCase(),
        );

        return matched.map((rec, index) => ({
            id: `hist-${rec.id}-${index}`,
            title:
                rec.status === 'Active'
                    ? `Assigned to ${rec.assignedTo.name}`
                    : `Returned from ${rec.assignedTo.name}`,
            actor: rec.assignedBy.name,
            roleLabel: rec.department,
            date:
                rec.status === 'Returned' && rec.returnDate
                    ? `${rec.assignDate} → ${rec.returnDate}`
                    : rec.assignDate,
            active: index === 0 && rec.status === 'Active',
            dotColor:
                index === 0 && rec.status === 'Active'
                    ? 'blue'
                    : index === 0
                      ? 'dark'
                      : 'hollow',
        }));
    }, [assignments, selectedAdminAsset]);

    const handleClose = () => {
        setConfirmingEol(false);
        closeAdminAssetDetail();
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="admin-asset-detail-title"
            onClose={handleClose}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    handleClose();
                }
            }}
        >
            {selectedAdminAsset && (
                <div className="fault-drawer">
                    <header className="fault-drawer__header">
                        <button
                            type="button"
                            className="fault-drawer__back-btn"
                            onClick={handleClose}
                            aria-label="Close asset details drawer"
                        >
                            <ChevronLeft size={18} strokeWidth={1.8} />
                        </button>
                        <h2
                            id="admin-asset-detail-title"
                            className="fault-drawer__title"
                        >
                            {selectedAdminAsset.name}
                        </h2>
                    </header>

                    <div className="fault-drawer__body staff-asset-detail__body">
                        <div className="staff-asset-detail__hero">
                            <img
                                src={selectedAdminAsset.imageUrl}
                                alt={selectedAdminAsset.name}
                                className="staff-asset-detail__image"
                            />
                        </div>

                        <div className="staff-asset-detail__qr-pill">
                            <QrCodeMiniSvg />
                            <span className="staff-asset-detail__qr-code">
                                {selectedAdminAsset.assetId}
                            </span>
                        </div>

                        <dl className="staff-asset-detail__specs">
                            <div className="staff-asset-detail__row">
                                <dt>Status</dt>
                                <dd>
                                    <AssetStatusBadge
                                        status={selectedAdminAsset.status}
                                    />
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Category</dt>
                                <dd>{selectedAdminAsset.category}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Serial Number</dt>
                                <dd className="is-bold">
                                    {selectedAdminAsset.serialNo}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Assigned To</dt>
                                <dd
                                    className={
                                        selectedAdminAsset.assignedTo
                                            ? 'is-underlined'
                                            : ''
                                    }
                                >
                                    {selectedAdminAsset.assignedTo
                                        ? selectedAdminAsset.assignedTo.name
                                        : 'Unassigned'}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Department</dt>
                                <dd>
                                    {selectedAdminAsset.department ||
                                        (selectedAdminAsset.assignedTo?.type ===
                                        'department'
                                            ? selectedAdminAsset.assignedTo.name
                                            : 'IT Dept.')}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Location</dt>
                                <dd>{selectedAdminAsset.location}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Last Updated</dt>
                                <dd>{selectedAdminAsset.lastUpdated}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Condition</dt>
                                <dd>
                                    <AssetConditionBadge
                                        condition={selectedAdminAsset.condition}
                                    />
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Warranty Status</dt>
                                <dd>{selectedAdminAsset.warranty}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Warranty Expiry</dt>
                                <dd>
                                    {selectedAdminAsset.warrantyExpiry ||
                                        'Mar 19, 2027'}
                                </dd>
                            </div>
                        </dl>

                        {confirmingEol && (
                            <div
                                className="drawer-inline-confirm"
                                role="alertdialog"
                                aria-label="Confirm marking asset as EOL"
                            >
                                <p className="drawer-inline-confirm__title">
                                    Mark {selectedAdminAsset.assetId} as EOL?
                                </p>
                                <p className="drawer-inline-confirm__text">
                                    This retires the asset from active use while
                                    preserving its historical assignment and
                                    maintenance records.
                                </p>
                                <div className="drawer-inline-confirm__actions">
                                    <button
                                        type="button"
                                        className="fault-drawer__btn fault-drawer__btn--discard"
                                        onClick={() => setConfirmingEol(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="fault-drawer__btn drawer-inline-confirm__danger"
                                        onClick={() => {
                                            retireAsset(selectedAdminAsset.id);
                                            setConfirmingEol(false);
                                        }}
                                    >
                                        Confirm EOL
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="admin-asset-history">
                            {historySteps.length > 0 ? (
                                <RequestTimeline
                                    title="Assignment History"
                                    steps={historySteps}
                                />
                            ) : (
                                <>
                                    <h4 className="request-timeline__title">
                                        Assignment History
                                    </h4>
                                    <p className="admin-asset-history__empty">
                                        No previous assignments recorded for
                                        this asset.
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    <footer className="staff-asset-detail__footer">
                        {isAdmin ? (
                            <>
                                <button
                                    type="button"
                                    className="ui-btn ui-btn--outline-pill"
                                    onClick={() =>
                                        openEditAsset(selectedAdminAsset)
                                    }
                                >
                                    <Pencil size={14} strokeWidth={1.9} />
                                    <span>Edit Asset</span>
                                </button>

                                {selectedAdminAsset.status === 'Unassigned' && (
                                    <button
                                        type="button"
                                        className="ui-btn ui-btn--outline-pill"
                                        onClick={() =>
                                            openNewAssignment({
                                                preselectedAsset:
                                                    selectedAdminAsset.name,
                                            })
                                        }
                                    >
                                        <UserPlus size={14} strokeWidth={1.9} />
                                        <span>Assign Asset</span>
                                    </button>
                                )}

                                {selectedAdminAsset.status !== 'EOL' && (
                                    <button
                                        type="button"
                                        className="ui-btn ui-btn--outline-pill"
                                        onClick={() => setConfirmingEol(true)}
                                    >
                                        <AlertTriangle
                                            size={14}
                                            strokeWidth={1.9}
                                        />
                                        <span>Mark as EOL</span>
                                    </button>
                                )}
                            </>
                        ) : (
                            <>
                                {selectedAdminAsset.status === 'Unassigned' && (
                                    <button
                                        type="button"
                                        className="ui-btn ui-btn--outline-pill"
                                        onClick={() =>
                                            openNewAssignment({
                                                preselectedAsset:
                                                    selectedAdminAsset.name,
                                                targetType: 'Personnel',
                                            })
                                        }
                                    >
                                        <UserPlus size={14} strokeWidth={1.9} />
                                        <span>Assign Asset</span>
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="ui-btn ui-btn--outline-pill"
                                    onClick={() => {
                                        const name = selectedAdminAsset.name;
                                        handleClose();
                                        openReportFault(name);
                                    }}
                                >
                                    <AlertTriangle
                                        size={14}
                                        strokeWidth={1.9}
                                    />
                                    <span>Report Fault</span>
                                </button>
                            </>
                        )}
                    </footer>
                </div>
            )}
        </dialog>
    );
}
