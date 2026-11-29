import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Monitor } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import { AssetRequestStatusBadge } from '../assets/AssetStatusBadge';
import Badge from '../ui/Badge';
import RequestTimeline from '../ui/RequestTimeline';
import SearchInput from '../ui/SearchInput';

export default function ViewAssetRequestsDrawer() {
    const {
        viewAssetRequestsOpen,
        selectedAssetRequest,
        staffAssetRequests,
        closeViewAssetRequests,
        selectAssetRequestDetail,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (viewAssetRequestsOpen && !dialog.open) {
            dialog.showModal();
        } else if (!viewAssetRequestsOpen && dialog.open) {
            dialog.close();
        }
    }, [viewAssetRequestsOpen]);

    const filteredRequests = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return staffAssetRequests;
        return staffAssetRequests.filter((req) =>
            [req.requestId, req.assetName, req.category, req.status, req.dateSubmitted]
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [staffAssetRequests, searchQuery]);

    const handleClose = () => {
        setSearchQuery('');
        closeViewAssetRequests();
    };

    const handleBack = () => {
        if (selectedAssetRequest) {
            selectAssetRequestDetail(null);
        } else {
            handleClose();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="asset-requests-drawer-title"
            onClose={handleClose}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    handleClose();
                }
            }}
        >
            <div className="fault-drawer">
                <header className="fault-drawer__header">
                    <button
                        type="button"
                        className="fault-drawer__back-btn"
                        onClick={handleBack}
                        aria-label={
                            selectedAssetRequest
                                ? 'Back to Asset Requests list'
                                : 'Close Asset Requests drawer'
                        }
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2
                        id="asset-requests-drawer-title"
                        className="fault-drawer__title"
                    >
                        {selectedAssetRequest
                            ? `Asset Request #${selectedAssetRequest.requestId}`
                            : 'Asset Requests'}
                    </h2>
                </header>

                {selectedAssetRequest ? (
                    <div className="fault-drawer__body detail-drawer__body">
                        <div className="request-detail-summary">
                            <div className="request-detail-summary__thumb-wrap">
                                {selectedAssetRequest.thumbnailUrl ? (
                                    <img
                                        src={selectedAssetRequest.thumbnailUrl}
                                        alt={selectedAssetRequest.assetName}
                                        className="request-detail-summary__thumb request-detail-summary__thumb--contain"
                                    />
                                ) : (
                                    <div className="request-detail-summary__placeholder">
                                        <Monitor size={24} strokeWidth={1.5} />
                                    </div>
                                )}
                            </div>

                            <div className="request-detail-summary__info">
                                <h3 className="request-detail-summary__asset-name">
                                    {selectedAssetRequest.assetName}
                                </h3>

                                <div className="request-detail-summary__badge-row">
                                    <Badge tone="category">
                                        {selectedAssetRequest.category}
                                    </Badge>
                                </div>

                                {selectedAssetRequest.requestType ===
                                'New Asset' ? (
                                    <>
                                        {selectedAssetRequest.specification && (
                                            <div className="request-detail-summary__block">
                                                <span className="request-detail-summary__label">
                                                    Asset Specification:
                                                </span>
                                                <p className="request-detail-summary__text">
                                                    {
                                                        selectedAssetRequest.specification
                                                    }
                                                </p>
                                            </div>
                                        )}

                                        {selectedAssetRequest.justification && (
                                            <div className="request-detail-summary__block">
                                                <span className="request-detail-summary__label">
                                                    Justification:
                                                </span>
                                                <p className="request-detail-summary__text">
                                                    {
                                                        selectedAssetRequest.justification
                                                    }
                                                </p>
                                            </div>
                                        )}

                                        {selectedAssetRequest.requestReason && (
                                            <div className="request-detail-summary__inline-row">
                                                <span className="request-detail-summary__label">
                                                    Request Reason:
                                                </span>
                                                <strong className="request-detail-summary__strong">
                                                    {
                                                        selectedAssetRequest.requestReason
                                                    }
                                                </strong>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        {selectedAssetRequest.replacementFor && (
                                            <div className="request-detail-summary__block">
                                                <span className="request-detail-summary__label">
                                                    Replacement for:
                                                </span>
                                                <p className="request-detail-summary__text">
                                                    {
                                                        selectedAssetRequest.replacementFor
                                                    }
                                                </p>
                                            </div>
                                        )}

                                        {selectedAssetRequest.reasonForReplacement && (
                                            <div className="request-detail-summary__block">
                                                <span className="request-detail-summary__label">
                                                    Reason for Replacement:
                                                </span>
                                                <p className="request-detail-summary__text">
                                                    {
                                                        selectedAssetRequest.reasonForReplacement
                                                    }
                                                </p>
                                            </div>
                                        )}
                                    </>
                                )}

                                <div className="request-detail-summary__inline-row">
                                    <span className="request-detail-summary__label">
                                        Date Submitted:
                                    </span>
                                    <strong className="request-detail-summary__strong">
                                        {selectedAssetRequest.detailDateSubmitted ||
                                            selectedAssetRequest.dateSubmitted}
                                    </strong>
                                </div>

                                <div className="request-detail-summary__inline-row">
                                    <span className="request-detail-summary__label">
                                        Current Status:
                                    </span>
                                    <AssetRequestStatusBadge
                                        status={selectedAssetRequest.status}
                                    />
                                </div>

                                <RequestTimeline
                                    steps={selectedAssetRequest.history}
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="fault-drawer__body asset-requests-list__body">
                        <div className="asset-requests-list__search">
                            <SearchInput
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder="Search Asset Request..."
                                ariaLabel="Search asset requests"
                            />
                        </div>

                        {filteredRequests.length === 0 ? (
                            <div className="assets-empty-state">
                                <p>No asset requests match your search.</p>
                            </div>
                        ) : (
                            <div className="asset-requests-grid">
                                {filteredRequests.map((req) => (
                                    <button
                                        key={req.id}
                                        type="button"
                                        className="asset-request-card"
                                        onClick={() =>
                                            selectAssetRequestDetail(req)
                                        }
                                    >
                                        <span className="asset-request-card__id">
                                            #{req.requestId}
                                        </span>
                                        <span className="asset-request-card__name">
                                            {req.assetName}
                                        </span>
                                        <div className="asset-request-card__footer">
                                            <div className="asset-request-card__meta-col">
                                                <span className="asset-request-card__meta-label">
                                                    Status
                                                </span>
                                                <AssetRequestStatusBadge
                                                    status={req.status}
                                                />
                                            </div>
                                            <div className="asset-request-card__meta-col">
                                                <span className="asset-request-card__meta-label">
                                                    Date Submitted
                                                </span>
                                                <strong className="asset-request-card__date">
                                                    {req.dateSubmitted}
                                                </strong>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </dialog>
    );
}
