import { useEffect, useRef } from 'react';
import { AlertCircle, AlertTriangle, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';

function QrCodeMiniSvg() {
    return (
        <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
        >
            <rect x="2" y="2" width="8" height="8" rx="1" stroke="#111827" strokeWidth="1.8" />
            <rect x="4.6" y="4.6" width="2.8" height="2.8" fill="#111827" />
            <rect x="18" y="2" width="8" height="8" rx="1" stroke="#111827" strokeWidth="1.8" />
            <rect x="20.6" y="4.6" width="2.8" height="2.8" fill="#111827" />
            <rect x="2" y="18" width="8" height="8" rx="1" stroke="#111827" strokeWidth="1.8" />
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

export default function StaffAssetDetailDrawer() {
    const {
        selectedStaffAsset,
        closeStaffAssetDetail,
        openReportMissing,
        openReportFault,
    } = useStaffWorkspace();
    const { user } = useAuth();
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (selectedStaffAsset && !dialog.open) {
            dialog.showModal();
        } else if (!selectedStaffAsset && dialog.open) {
            dialog.close();
        }
    }, [selectedStaffAsset]);

    const assigneeName =
        user?.role === 'Staff' && user.name ? user.name : 'Mubarak Lawan';

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="staff-asset-detail-title"
            onClose={closeStaffAssetDetail}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    closeStaffAssetDetail();
                }
            }}
        >
            {selectedStaffAsset && (
                <div className="fault-drawer">
                    <header className="fault-drawer__header">
                        <button
                            type="button"
                            className="fault-drawer__back-btn"
                            onClick={closeStaffAssetDetail}
                            aria-label="Close asset details drawer"
                        >
                            <ChevronLeft size={18} strokeWidth={1.8} />
                        </button>
                        <h2
                            id="staff-asset-detail-title"
                            className="fault-drawer__title"
                        >
                            {selectedStaffAsset.name}
                        </h2>
                    </header>

                    <div className="fault-drawer__body staff-asset-detail__body">
                        <div className="staff-asset-detail__hero">
                            <img
                                src={selectedStaffAsset.imageUrl}
                                alt={selectedStaffAsset.name}
                                className="staff-asset-detail__image"
                            />
                        </div>

                        <div className="staff-asset-detail__qr-pill">
                            <QrCodeMiniSvg />
                            <span className="staff-asset-detail__qr-code">
                                {selectedStaffAsset.assetId}
                            </span>
                        </div>

                        <dl className="staff-asset-detail__specs">
                            <div className="staff-asset-detail__row">
                                <dt>Status</dt>
                                <dd>
                                    <span
                                        className={`staff-status-dot-pill ${
                                            selectedStaffAsset.status ===
                                            'In Use'
                                                ? 'is-green'
                                                : 'is-orange'
                                        }`}
                                    >
                                        <span
                                            className="staff-status-dot-pill__dot"
                                            aria-hidden="true"
                                        />
                                        <span>{selectedStaffAsset.status}</span>
                                    </span>
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Category</dt>
                                <dd>{selectedStaffAsset.category}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Serial Number</dt>
                                <dd className="is-bold">
                                    {selectedStaffAsset.detailSerialNo ||
                                        selectedStaffAsset.serialNo}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Assigned To</dt>
                                <dd className="is-underlined">{assigneeName}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Department</dt>
                                <dd>
                                    {selectedStaffAsset.detailDepartment ||
                                        'MCC'}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row staff-asset-detail__row--multiline">
                                <dt>Location</dt>
                                <dd>
                                    <span>
                                        {selectedStaffAsset.detailLocationLine1 ||
                                            selectedStaffAsset.location}
                                    </span>
                                    {selectedStaffAsset.detailLocationLine2 && (
                                        <span>
                                            {
                                                selectedStaffAsset.detailLocationLine2
                                            }
                                        </span>
                                    )}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Assignment Date</dt>
                                <dd>{selectedStaffAsset.assignedDate}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Condition</dt>
                                <dd>{selectedStaffAsset.condition}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Warranty Status</dt>
                                <dd>
                                    {selectedStaffAsset.warrantyStatus ||
                                        'Active'}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Warranty Expiry</dt>
                                <dd>
                                    {selectedStaffAsset.warrantyExpiry ||
                                        'Mar 19, 2027'}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <footer className="staff-asset-detail__footer">
                        <button
                            type="button"
                            className="ui-btn ui-btn--outline-pill"
                            onClick={() =>
                                openReportMissing(selectedStaffAsset.name)
                            }
                        >
                            <AlertCircle size={15} strokeWidth={1.9} />
                            <span>Report Missing</span>
                        </button>

                        <button
                            type="button"
                            className="ui-btn ui-btn--outline-pill"
                            onClick={() =>
                                openReportFault(selectedStaffAsset.name)
                            }
                        >
                            <AlertTriangle size={15} strokeWidth={1.9} />
                            <span>Report Fault</span>
                        </button>
                    </footer>
                </div>
            )}
        </dialog>
    );
}
