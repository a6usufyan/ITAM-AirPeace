import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, ChevronDown, ChevronLeft, Wrench } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import { MOCK_EVIDENCE_THUMBNAIL } from '../../data/mockStaffData';
import type {
    AssetCondition,
    MaintenanceRequestStatus,
} from '../../types/asset';
import { MaintenanceStatusBadge } from '../assets/AssetStatusBadge';
import Badge from '../ui/Badge';
import RequestTimeline from '../ui/RequestTimeline';

const STATUS_OPTIONS: MaintenanceRequestStatus[] = ['Open', 'Pending', 'Closed'];
const CONDITION_OPTIONS: AssetCondition[] = [
    'Excellent',
    'Good',
    'Bad',
    'Damaged',
];

export default function MaintenanceRequestDetailDrawer() {
    const {
        selectedMaintenanceRequest,
        closeMaintenanceDetail,
        activeRole,
        clearMaintenanceRequest,
        addMaintenanceLog,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const [workPerformed, setWorkPerformed] = useState('');
    const [nextStatus, setNextStatus] =
        useState<MaintenanceRequestStatus>('Pending');
    const [postCondition, setPostCondition] = useState<AssetCondition>('Good');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (selectedMaintenanceRequest && !dialog.open) {
            setWorkPerformed('');
            setNextStatus(
                selectedMaintenanceRequest.status === 'Closed'
                    ? 'Closed'
                    : 'Pending',
            );
            setPostCondition('Good');
            dialog.showModal();
        } else if (!selectedMaintenanceRequest && dialog.open) {
            dialog.close();
        }
    }, [selectedMaintenanceRequest]);

    const isAdmin = activeRole === 'Admin';
    const isDeptOfficer = activeRole === 'Department Officer';
    const isClosed = selectedMaintenanceRequest?.status === 'Closed';

    const handleSaveLog = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedMaintenanceRequest || !workPerformed.trim()) return;
        addMaintenanceLog(
            selectedMaintenanceRequest.id,
            workPerformed,
            nextStatus,
            nextStatus === 'Closed' ? postCondition : undefined,
        );
        setWorkPerformed('');
    };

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
                                    {(isAdmin || isDeptOfficer) &&
                                        selectedMaintenanceRequest.clearedByDeptOfficer && (
                                            <Badge tone="blue">
                                                Cleared by Dept.
                                            </Badge>
                                        )}
                                </div>

                                {(isAdmin || isDeptOfficer) && (
                                    <div className="request-detail-summary__inline-row">
                                        <span className="request-detail-summary__label">
                                            Reported By:
                                        </span>
                                        <strong className="request-detail-summary__strong">
                                            {selectedMaintenanceRequest.reportedBy ||
                                                'Mubarak Lawan'}{' '}
                                            (
                                            {selectedMaintenanceRequest.department ||
                                                'MCC Dept.'}
                                            )
                                        </strong>
                                    </div>
                                )}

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

                        {/* Official Maintenance Logs (visible to Admin & Officer; editable ONLY by Admin) */}
                        {(isAdmin ||
                            isDeptOfficer ||
                            (selectedMaintenanceRequest.logs &&
                                selectedMaintenanceRequest.logs.length > 0)) && (
                            <div className="maintenance-logs-section">
                                <h4 className="request-timeline__title">
                                    Maintenance Logs
                                </h4>

                                {selectedMaintenanceRequest.logs &&
                                selectedMaintenanceRequest.logs.length > 0 ? (
                                    <ul className="maintenance-logs-list">
                                        {selectedMaintenanceRequest.logs.map(
                                            (entry) => (
                                                <li
                                                    key={entry.id}
                                                    className="maintenance-log-item"
                                                >
                                                    <p className="maintenance-log-item__text">
                                                        {entry.workPerformed}
                                                    </p>
                                                    <div className="maintenance-log-item__meta">
                                                        <span>
                                                            {entry.loggedBy},
                                                            admin • {entry.date}
                                                        </span>
                                                        <MaintenanceStatusBadge
                                                            status={
                                                                entry.statusAfter
                                                            }
                                                        />
                                                    </div>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                ) : (
                                    <p className="admin-asset-history__empty">
                                        No official maintenance work logged yet.
                                    </p>
                                )}

                                {isAdmin && !isClosed && (
                                    <form
                                        className="maintenance-log-form"
                                        onSubmit={handleSaveLog}
                                    >
                                        <p className="maintenance-log-form__heading">
                                            Add Maintenance Log
                                        </p>

                                        <div
                                            className={`fault-field ${
                                                workPerformed ? 'has-value' : ''
                                            }`}
                                        >
                                            {workPerformed && (
                                                <label
                                                    htmlFor="maint-log-notes"
                                                    className="fault-field__floating-label"
                                                >
                                                    Work Performed
                                                </label>
                                            )}
                                            <textarea
                                                id="maint-log-notes"
                                                rows={3}
                                                className="fault-field__control fault-field__textarea"
                                                value={workPerformed}
                                                onChange={(e) =>
                                                    setWorkPerformed(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Describe diagnostics, repair, or resolution performed..."
                                                required
                                            />
                                        </div>

                                        <div className="drawer-two-col-grid">
                                            <div className="fault-field has-value">
                                                <label
                                                    htmlFor="maint-log-status"
                                                    className="fault-field__floating-label"
                                                >
                                                    Update Status
                                                </label>
                                                <div className="fault-field__select-wrap">
                                                    <select
                                                        id="maint-log-status"
                                                        className="fault-field__control fault-field__select"
                                                        value={nextStatus}
                                                        onChange={(e) =>
                                                            setNextStatus(
                                                                e.target
                                                                    .value as MaintenanceRequestStatus,
                                                            )
                                                        }
                                                    >
                                                        {STATUS_OPTIONS.map(
                                                            (st) => (
                                                                <option
                                                                    key={st}
                                                                    value={st}
                                                                >
                                                                    {st}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                    <ChevronDown
                                                        size={15}
                                                        className="fault-field__chevron"
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                            </div>

                                            {nextStatus === 'Closed' && (
                                                <div className="fault-field has-value">
                                                    <label
                                                        htmlFor="maint-log-cond"
                                                        className="fault-field__floating-label"
                                                    >
                                                        Post-Maintenance
                                                        Condition
                                                    </label>
                                                    <div className="fault-field__select-wrap">
                                                        <select
                                                            id="maint-log-cond"
                                                            className="fault-field__control fault-field__select"
                                                            value={
                                                                postCondition
                                                            }
                                                            onChange={(e) =>
                                                                setPostCondition(
                                                                    e.target
                                                                        .value as AssetCondition,
                                                                )
                                                            }
                                                        >
                                                            {CONDITION_OPTIONS.map(
                                                                (c) => (
                                                                    <option
                                                                        key={c}
                                                                        value={c}
                                                                    >
                                                                        {c}
                                                                    </option>
                                                                ),
                                                            )}
                                                        </select>
                                                        <ChevronDown
                                                            size={15}
                                                            className="fault-field__chevron"
                                                            aria-hidden="true"
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="maintenance-log-form__actions">
                                            <button
                                                type="submit"
                                                className={`fault-drawer__btn fault-drawer__btn--submit ${
                                                    workPerformed.trim()
                                                        ? 'is-ready'
                                                        : ''
                                                }`}
                                                disabled={!workPerformed.trim()}
                                            >
                                                Save Maintenance Log
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        )}
                    </div>

                    {!isClosed && (isAdmin || isDeptOfficer) && (
                        <footer className="staff-asset-detail__footer">
                            {isDeptOfficer &&
                                !selectedMaintenanceRequest.clearedByDeptOfficer && (
                                    <button
                                        type="button"
                                        className="fault-drawer__btn fault-drawer__btn--submit is-ready"
                                        onClick={() =>
                                            clearMaintenanceRequest(
                                                selectedMaintenanceRequest.id,
                                            )
                                        }
                                    >
                                        <CheckCircle2 size={14} />
                                        <span>Clear Request</span>
                                    </button>
                                )}

                            {isAdmin && (
                                <>
                                    {selectedMaintenanceRequest.status ===
                                        'Open' && (
                                        <button
                                            type="button"
                                            className="ui-btn ui-btn--outline-pill"
                                            onClick={() =>
                                                addMaintenanceLog(
                                                    selectedMaintenanceRequest.id,
                                                    'Request approved and maintenance started.',
                                                    'Pending',
                                                )
                                            }
                                        >
                                            <Wrench size={14} />
                                            <span>
                                                Approve & Start Maintenance
                                            </span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="fault-drawer__btn fault-drawer__btn--submit is-ready"
                                        onClick={() =>
                                            addMaintenanceLog(
                                                selectedMaintenanceRequest.id,
                                                'Maintenance completed and verified operational.',
                                                'Closed',
                                                'Good',
                                            )
                                        }
                                    >
                                        <CheckCircle2 size={14} />
                                        <span>Mark Resolved</span>
                                    </button>
                                </>
                            )}
                        </footer>
                    )}
                </div>
            )}
        </dialog>
    );
}
