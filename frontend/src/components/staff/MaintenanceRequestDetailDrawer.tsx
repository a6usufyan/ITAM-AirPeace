import { useEffect, useRef } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import { MOCK_EVIDENCE_THUMBNAIL } from '../../data/mockStaffData';
import { MaintenanceStatusBadge } from '../assets/AssetStatusBadge';
import Badge from '../ui/Badge';
import RequestTimeline from '../ui/RequestTimeline';

export default function MaintenanceRequestDetailDrawer() {
    const { selectedMaintenanceRequest, closeMaintenanceDetail } =
        useStaffWorkspace();
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (selectedMaintenanceRequest && !dialog.open) {
            dialog.showModal();
        } else if (!selectedMaintenanceRequest && dialog.open) {
            dialog.close();
        }
    }, [selectedMaintenanceRequest]);

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="maint-detail-drawer-title"
            onClose={closeMaintenanceDetail}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    closeMaintenanceDetail();
                }
            }}
        >
            {selectedMaintenanceRequest && (
                <div className="fault-drawer">
                    <header className="fault-drawer__header">
                        <button
                            type="button"
                            className="fault-drawer__back-btn"
                            onClick={closeMaintenanceDetail}
                            aria-label="Close Maintenance Request details"
                        >
                            <ChevronLeft size={18} strokeWidth={1.8} />
                        </button>
                        <h2
                            id="maint-detail-drawer-title"
                            className="fault-drawer__title"
                        >
                            Maintenance Request #
                            {selectedMaintenanceRequest.requestId}
                        </h2>
                    </header>

                    <div className="fault-drawer__body detail-drawer__body">
                        <div className="request-detail-summary">
                            <div className="request-detail-summary__thumb-wrap">
                                <img
                                    src={
                                        selectedMaintenanceRequest.evidenceThumbUrl ||
                                        MOCK_EVIDENCE_THUMBNAIL
                                    }
                                    alt={
                                        selectedMaintenanceRequest.affectedAsset
                                    }
                                    className="request-detail-summary__thumb"
                                />
                            </div>

                            <div className="request-detail-summary__info">
                                <h3 className="request-detail-summary__asset-name">
                                    {selectedMaintenanceRequest.affectedAsset}
                                </h3>

                                <div className="request-detail-summary__badge-row">
                                    <Badge tone="category">
                                        {
                                            selectedMaintenanceRequest.issueCategory
                                        }
                                    </Badge>
                                </div>

                                <div className="request-detail-summary__block">
                                    <span className="request-detail-summary__label">
                                        Description:
                                    </span>
                                    <p className="request-detail-summary__text">
                                        {selectedMaintenanceRequest.description}
                                    </p>
                                </div>

                                <div className="request-detail-summary__inline-row">
                                    <span className="request-detail-summary__label">
                                        Date Submitted:
                                    </span>
                                    <strong className="request-detail-summary__strong">
                                        {selectedMaintenanceRequest.detailDateSubmitted ||
                                            selectedMaintenanceRequest.dateSubmitted}
                                    </strong>
                                </div>

                                <div className="request-detail-summary__inline-row">
                                    <span className="request-detail-summary__label">
                                        Current Status:
                                    </span>
                                    <MaintenanceStatusBadge
                                        status={
                                            selectedMaintenanceRequest.status
                                        }
                                    />
                                </div>

                                <RequestTimeline
                                    steps={selectedMaintenanceRequest.history}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </dialog>
    );
}
