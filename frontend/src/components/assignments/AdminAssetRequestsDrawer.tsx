import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Monitor, UserPlus } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import { AssetRequestStatusBadge } from '../assets/AssetStatusBadge';
import Badge from '../ui/Badge';
import RequestTimeline from '../ui/RequestTimeline';
import SearchInput from '../ui/SearchInput';

type RequestFilterTab = 'All' | 'Cleared' | 'Pending' | 'Closed';

export default function AdminAssetRequestsDrawer() {
    const {
        adminAssetRequestsOpen,
        selectedAdminAssetRequest,
        staffAssetRequests,
        closeAdminAssetRequests,
        selectAdminAssetRequest,
        reviewAssetRequest,
        openNewAssignment,
        activeRole,
        officerDepartment,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTab, setFilterTab] = useState<RequestFilterTab>('All');
    const [reviewComment, setReviewComment] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (adminAssetRequestsOpen && !dialog.open) {
            dialog.showModal();
        } else if (!adminAssetRequestsOpen && dialog.open) {
            dialog.close();
        }
    }, [adminAssetRequestsOpen]);

    useEffect(() => {
        setReviewComment('');
    }, [selectedAdminAssetRequest?.id]);

    const scopedRequests = useMemo(() => {
        if (activeRole === 'Department Officer') {
            return staffAssetRequests.filter(
                (r) =>
                    !r.requesterDepartment ||
                    r.requesterDepartment === officerDepartment ||
                    r.requesterDepartment === 'MCC Dept.',
            );
        }
        return staffAssetRequests;
    }, [staffAssetRequests, activeRole, officerDepartment]);

    const filteredRequests = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return scopedRequests.filter((req) => {
            if (filterTab === 'Cleared') {
                if (!(req.clearedByDeptOfficer && req.status === 'Pending')) {
                    return false;
                }
            } else if (filterTab === 'Pending' && req.status !== 'Pending') {
                return false;
            } else if (filterTab === 'Closed' && req.status !== 'Closed') {
                return false;
            }

            if (!q) return true;
            return [
                req.requestId,
                req.assetName,
                req.category,
                req.status,
                req.requesterName || '',
                req.requesterDepartment || '',
                req.dateSubmitted,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q);
        });
    }, [scopedRequests, searchQuery, filterTab]);

    const handleClose = () => {
        setSearchQuery('');
        setFilterTab('All');
        setReviewComment('');
        closeAdminAssetRequests();
    };

    const handleBack = () => {
        if (selectedAdminAssetRequest) {
            selectAdminAssetRequest(null);
        } else {
            handleClose();
        }
    };

    const isDeptOfficer = activeRole === 'Department Officer';
    const isPending = selectedAdminAssetRequest?.status === 'Pending';
    const isApproved = selectedAdminAssetRequest?.adminDecision === 'Approved';

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="admin-asset-requests-drawer-title"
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
                            selectedAdminAssetRequest
                                ? 'Back to Asset Requests list'
                                : 'Close Asset Requests drawer'
                        }
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2
                        id="admin-asset-requests-drawer-title"
                        className="fault-drawer__title"
                    >
                        {selectedAdminAssetRequest
                            ? `Asset Request #${selectedAdminAssetRequest.requestId}`
                            : 'Asset Requests'}
                    </h2>
                </header>

                {selectedAdminAssetRequest ? (
                    <>
                        <div className="fault-drawer__body detail-drawer__body">
                            <div className="request-detail-summary">
                                <div className="request-detail-summary__thumb-wrap">
                                    {selectedAdminAssetRequest.thumbnailUrl ? (
                                        <img
                                            src={
                                                selectedAdminAssetRequest.thumbnailUrl
                                            }
                                            alt={
                                                selectedAdminAssetRequest.assetName
                                            }
                                            className="request-detail-summary__thumb request-detail-summary__thumb--contain"
                                        />
                                    ) : (
                                        <div className="request-detail-summary__placeholder">
                                            <Monitor
                                                size={24}
                                                strokeWidth={1.5}
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="request-detail-summary__info">
                                    <h3 className="request-detail-summary__asset-name">
                                        {selectedAdminAssetRequest.assetName}
                                    </h3>

                                    <div className="request-detail-summary__badge-row">
                                        <Badge tone="category">
                                            {selectedAdminAssetRequest.category}
                                        </Badge>
                                        {selectedAdminAssetRequest.clearedByDeptOfficer &&
                                            selectedAdminAssetRequest.status ===
                                                'Pending' && (
                                                <Badge tone="blue">
                                                    Cleared by Dept.
                                                </Badge>
                                            )}
                                    </div>

                                    <div className="request-detail-summary__inline-row">
                                        <span className="request-detail-summary__label">
                                            Requested By:
                                        </span>
                                        <strong className="request-detail-summary__strong">
                                            {selectedAdminAssetRequest.requesterName ||
                                                'Mubarak Lawan'}{' '}
                                            (
                                            {selectedAdminAssetRequest.requesterDepartment ||
                                                'MCC Dept.'}
                                            )
                                        </strong>
                                    </div>

                                    {selectedAdminAssetRequest.requestType ===
                                    'New Asset' ? (
                                        <>
                                            {selectedAdminAssetRequest.specification && (
                                                <div className="request-detail-summary__block">
                                                    <span className="request-detail-summary__label">
                                                        Asset Specification:
                                                    </span>
                                                    <p className="request-detail-summary__text">
                                                        {
                                                            selectedAdminAssetRequest.specification
                                                        }
                                                    </p>
                                                </div>
                                            )}

                                            {selectedAdminAssetRequest.justification && (
                                                <div className="request-detail-summary__block">
                                                    <span className="request-detail-summary__label">
                                                        Justification:
                                                    </span>
                                                    <p className="request-detail-summary__text">
                                                        {
                                                            selectedAdminAssetRequest.justification
                                                        }
                                                    </p>
                                                </div>
                                            )}

                                            {selectedAdminAssetRequest.requestReason && (
                                                <div className="request-detail-summary__inline-row">
                                                    <span className="request-detail-summary__label">
                                                        Request Reason:
                                                    </span>
                                                    <strong className="request-detail-summary__strong">
                                                        {
                                                            selectedAdminAssetRequest.requestReason
                                                        }
                                                    </strong>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            {selectedAdminAssetRequest.replacementFor && (
                                                <div className="request-detail-summary__block">
                                                    <span className="request-detail-summary__label">
                                                        Replacement for:
                                                    </span>
                                                    <p className="request-detail-summary__text">
                                                        {
                                                            selectedAdminAssetRequest.replacementFor
                                                        }
                                                    </p>
                                                </div>
                                            )}

                                            {selectedAdminAssetRequest.reasonForReplacement && (
                                                <div className="request-detail-summary__block">
                                                    <span className="request-detail-summary__label">
                                                        Reason for Replacement:
                                                    </span>
                                                    <p className="request-detail-summary__text">
                                                        {
                                                            selectedAdminAssetRequest.reasonForReplacement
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
                                            {selectedAdminAssetRequest.detailDateSubmitted ||
                                                selectedAdminAssetRequest.dateSubmitted}
                                        </strong>
                                    </div>

                                    <div className="request-detail-summary__inline-row">
                                        <span className="request-detail-summary__label">
                                            Current Status:
                                        </span>
                                        <AssetRequestStatusBadge
                                            status={
                                                selectedAdminAssetRequest.status
                                            }
                                        />
                                    </div>

                                    <RequestTimeline
                                        steps={
                                            selectedAdminAssetRequest.history
                                        }
                                    />
                                </div>
                            </div>

                            {isPending && (
                                <div className="admin-request-review-box">
                                    <div
                                        className={`fault-field ${
                                            reviewComment ? 'has-value' : ''
                                        }`}
                                    >
                                        {reviewComment && (
                                            <label
                                                htmlFor="asset-request-review-note"
                                                className="fault-field__floating-label"
                                            >
                                                Review Comment (optional)
                                            </label>
                                        )}
                                        <input
                                            id="asset-request-review-note"
                                            type="text"
                                            className="fault-field__control"
                                            value={reviewComment}
                                            onChange={(e) =>
                                                setReviewComment(e.target.value)
                                            }
                                            placeholder="Review Comment (optional)"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {isPending && (
                            <footer className="staff-asset-detail__footer">
                                {isDeptOfficer ? (
                                    !selectedAdminAssetRequest.clearedByDeptOfficer && (
                                        <button
                                            type="button"
                                            className="fault-drawer__btn fault-drawer__btn--submit is-ready"
                                            onClick={() =>
                                                reviewAssetRequest(
                                                    selectedAdminAssetRequest.id,
                                                    'cleared',
                                                    reviewComment,
                                                )
                                            }
                                        >
                                            Clear Request
                                        </button>
                                    )
                                ) : isApproved ? (
                                    <>
                                        <button
                                            type="button"
                                            className="btn btn--outline-pill"
                                            onClick={() =>
                                                reviewAssetRequest(
                                                    selectedAdminAssetRequest.id,
                                                    'resolved',
                                                    reviewComment,
                                                )
                                            }
                                        >
                                            Mark Resolved
                                        </button>
                                        <button
                                            type="button"
                                            className="fault-drawer__btn fault-drawer__btn--submit is-ready"
                                            onClick={() =>
                                                openNewAssignment({
                                                    preselectedTarget:
                                                        selectedAdminAssetRequest.requesterName ||
                                                        'Mubarak Lawan',
                                                    targetType: 'Personnel',
                                                })
                                            }
                                        >
                                            <UserPlus size={14} />
                                            <span>Assign Asset</span>
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            className="btn btn--outline-pill admin-request-reject-btn"
                                            onClick={() =>
                                                reviewAssetRequest(
                                                    selectedAdminAssetRequest.id,
                                                    'rejected',
                                                    reviewComment,
                                                )
                                            }
                                        >
                                            Reject
                                        </button>
                                        <button
                                            type="button"
                                            className="fault-drawer__btn fault-drawer__btn--submit is-ready"
                                            onClick={() =>
                                                reviewAssetRequest(
                                                    selectedAdminAssetRequest.id,
                                                    'approved',
                                                    reviewComment,
                                                )
                                            }
                                        >
                                            Approve Request
                                        </button>
                                    </>
                                )}
                            </footer>
                        )}
                    </>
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

                        <div
                            className="admin-requests-filter-chips"
                            role="tablist"
                            aria-label="Filter asset requests"
                        >
                            {(
                                [
                                    { key: 'All', label: 'All' },
                                    {
                                        key: 'Cleared',
                                        label: 'Cleared by Dept.',
                                    },
                                    { key: 'Pending', label: 'Pending' },
                                    { key: 'Closed', label: 'Closed' },
                                ] as Array<{
                                    key: RequestFilterTab;
                                    label: string;
                                }>
                            ).map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={filterTab === tab.key}
                                    className={`admin-requests-filter-chip ${
                                        filterTab === tab.key ? 'is-active' : ''
                                    }`}
                                    onClick={() => setFilterTab(tab.key)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {filteredRequests.length === 0 ? (
                            <div className="assets-empty-state">
                                <p>No asset requests match your criteria.</p>
                            </div>
                        ) : (
                            <div className="asset-requests-grid">
                                {filteredRequests.map((req) => (
                                    <button
                                        key={req.id}
                                        type="button"
                                        className="asset-request-card"
                                        onClick={() =>
                                            selectAdminAssetRequest(req)
                                        }
                                    >
                                        <span className="asset-request-card__id">
                                            #{req.requestId}
                                        </span>
                                        <span className="asset-request-card__name">
                                            {req.assetName}
                                        </span>
                                        <span className="asset-request-card__requester">
                                            {req.requesterName ||
                                                'Mubarak Lawan'}{' '}
                                            •{' '}
                                            {req.requesterDepartment ||
                                                'MCC Dept.'}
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
