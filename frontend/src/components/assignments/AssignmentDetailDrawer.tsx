import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Repeat, RotateCcw } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import type { AssetCondition, RequestTimelineStep } from '../../types/asset';
import { AssignmentStatusBadge } from '../assets/AssetStatusBadge';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import RequestTimeline from '../ui/RequestTimeline';

const CONDITION_OPTIONS: AssetCondition[] = [
    'Excellent',
    'Good',
    'Bad',
    'Damaged',
];

export default function AssignmentDetailDrawer() {
    const {
        selectedAssignment,
        closeAssignmentDetail,
        adminAssets,
        activeRole,
        returnAssignment,
        openNewAssignment,
    } = useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);
    const [returnFormOpen, setReturnFormOpen] = useState(false);
    const [returnCondition, setReturnCondition] =
        useState<AssetCondition>('Good');
    const [postReturnStatus, setPostReturnStatus] = useState<
        'Unassigned' | 'Maintenance'
    >('Unassigned');
    const [returnNotes, setReturnNotes] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (selectedAssignment && !dialog.open) {
            setReturnFormOpen(false);
            setReturnCondition('Good');
            setPostReturnStatus('Unassigned');
            setReturnNotes('');
            dialog.showModal();
        } else if (!selectedAssignment && dialog.open) {
            dialog.close();
        }
    }, [selectedAssignment]);

    const matchedAsset = useMemo(() => {
        if (!selectedAssignment) return null;
        return (
            adminAssets.find(
                (asset) =>
                    asset.serialNo === selectedAssignment.serialNo ||
                    asset.name === selectedAssignment.assetName,
            ) ?? null
        );
    }, [adminAssets, selectedAssignment]);

    const historySteps: RequestTimelineStep[] = useMemo(() => {
        if (!selectedAssignment) return [];

        const steps: RequestTimelineStep[] = [];

        if (selectedAssignment.status === 'Returned') {
            steps.push({
                id: `assign-${selectedAssignment.id}-returned`,
                title: selectedAssignment.returnCondition
                    ? `Asset Returned (${selectedAssignment.returnCondition} condition)`
                    : 'Asset Returned to Inventory',
                actor: selectedAssignment.assignedBy.name,
                roleLabel: 'admin',
                date:
                    selectedAssignment.returnDate ||
                    selectedAssignment.assignDate,
                active: true,
                dotColor: 'dark',
            });
        }

        steps.push({
            id: `assign-${selectedAssignment.id}-assigned`,
            title: `Assigned to ${selectedAssignment.assignedTo.name}`,
            actor: selectedAssignment.assignedBy.name,
            roleLabel: 'admin',
            date: selectedAssignment.assignDate,
            active: selectedAssignment.status === 'Active',
            dotColor:
                selectedAssignment.status === 'Active' ? 'blue' : 'hollow',
        });

        return steps;
    }, [selectedAssignment]);

    const handleConfirmReturn = (event: React.FormEvent) => {
        event.preventDefault();
        if (!selectedAssignment) return;
        returnAssignment(
            selectedAssignment.assignId,
            returnCondition,
            postReturnStatus,
            returnNotes,
        );
        setReturnFormOpen(false);
    };

    const canRecordReturn =
        activeRole === 'Admin' && selectedAssignment?.status === 'Active';

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="assignment-detail-title"
            onClose={closeAssignmentDetail}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    closeAssignmentDetail();
                }
            }}
        >
            {selectedAssignment && (
                <div className="fault-drawer">
                    <header className="fault-drawer__header">
                        <button
                            type="button"
                            className="fault-drawer__back-btn"
                            onClick={closeAssignmentDetail}
                            aria-label="Close assignment details drawer"
                        >
                            <ChevronLeft size={18} strokeWidth={1.8} />
                        </button>
                        <h2
                            id="assignment-detail-title"
                            className="fault-drawer__title"
                        >
                            Assignment #{selectedAssignment.assignId}
                        </h2>
                    </header>

                    <div className="fault-drawer__body assignment-detail__body">
                        <div className="assignment-detail__summary">
                            {matchedAsset?.imageUrl && (
                                <div className="assignment-detail__thumb-wrap">
                                    <img
                                        src={matchedAsset.imageUrl}
                                        alt={selectedAssignment.assetName}
                                        className="assignment-detail__thumb"
                                    />
                                </div>
                            )}
                            <div className="assignment-detail__summary-info">
                                <h3 className="assignment-detail__asset-name">
                                    {selectedAssignment.assetName}
                                </h3>
                                <p className="assignment-detail__serial">
                                    Serial: {selectedAssignment.serialNo}
                                </p>
                                <div className="assignment-detail__badges">
                                    <AssignmentStatusBadge
                                        status={selectedAssignment.status}
                                    />
                                    {(selectedAssignment.category ||
                                        matchedAsset?.category) && (
                                        <Badge tone="category">
                                            {selectedAssignment.category ||
                                                matchedAsset?.category}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        <dl className="staff-asset-detail__specs">
                            <div className="staff-asset-detail__row">
                                <dt>Assignment ID</dt>
                                <dd className="is-bold">
                                    {selectedAssignment.assignId}
                                </dd>
                            </div>

                            {(selectedAssignment.assetId ||
                                matchedAsset?.assetId) && (
                                <div className="staff-asset-detail__row">
                                    <dt>Asset ID</dt>
                                    <dd>
                                        {selectedAssignment.assetId ||
                                            matchedAsset?.assetId}
                                    </dd>
                                </div>
                            )}

                            <div className="staff-asset-detail__row">
                                <dt>Assigned To</dt>
                                <dd>
                                    <span className="assignment-detail__person">
                                        <Avatar
                                            type={
                                                selectedAssignment.assignedTo
                                                    .type
                                            }
                                            name={
                                                selectedAssignment.assignedTo
                                                    .name
                                            }
                                            initials={
                                                selectedAssignment.assignedTo
                                                    .initials
                                            }
                                            color={
                                                selectedAssignment.assignedTo
                                                    .avatarColor
                                            }
                                            size="sm"
                                        />
                                        <span>
                                            {selectedAssignment.assignedTo.name}
                                        </span>
                                    </span>
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Assignee Type</dt>
                                <dd>
                                    {selectedAssignment.assignedTo.type ===
                                    'department'
                                        ? 'Department'
                                        : 'Personnel'}
                                </dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Department</dt>
                                <dd>{selectedAssignment.department}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Location</dt>
                                <dd>{selectedAssignment.location}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Assignment Date</dt>
                                <dd>{selectedAssignment.assignDate}</dd>
                            </div>

                            <div className="staff-asset-detail__row">
                                <dt>Assigned By</dt>
                                <dd>
                                    <span className="assignment-detail__person">
                                        <Avatar
                                            type="employee"
                                            name={
                                                selectedAssignment.assignedBy
                                                    .name
                                            }
                                            initials={
                                                selectedAssignment.assignedBy
                                                    .initials
                                            }
                                            color={
                                                selectedAssignment.assignedBy
                                                    .avatarColor
                                            }
                                            size="sm"
                                        />
                                        <span>
                                            {selectedAssignment.assignedBy.name}
                                        </span>
                                    </span>
                                </dd>
                            </div>

                            {selectedAssignment.status === 'Returned' && (
                                <>
                                    {selectedAssignment.returnDate && (
                                        <div className="staff-asset-detail__row">
                                            <dt>Return Date</dt>
                                            <dd>
                                                {selectedAssignment.returnDate}
                                            </dd>
                                        </div>
                                    )}
                                    {selectedAssignment.returnCondition && (
                                        <div className="staff-asset-detail__row">
                                            <dt>Return Condition</dt>
                                            <dd>
                                                {
                                                    selectedAssignment.returnCondition
                                                }
                                            </dd>
                                        </div>
                                    )}
                                    {selectedAssignment.returnNotes && (
                                        <div className="staff-asset-detail__row staff-asset-detail__row--multiline">
                                            <dt>Return Notes</dt>
                                            <dd>
                                                {selectedAssignment.returnNotes}
                                            </dd>
                                        </div>
                                    )}
                                </>
                            )}
                        </dl>

                        <div className="assignment-detail__timeline">
                            <RequestTimeline
                                title="Assignment History"
                                steps={historySteps}
                            />
                        </div>

                        {canRecordReturn && returnFormOpen && (
                            <form
                                className="assignment-detail__return-form"
                                onSubmit={handleConfirmReturn}
                            >
                                <h3 className="assignment-detail__return-title">
                                    Record Asset Return
                                </h3>

                                <div className="assignment-detail__return-grid">
                                    <div className="asset-filter-field">
                                        <label htmlFor="return-condition-select">
                                            Return Condition
                                        </label>
                                        <select
                                            id="return-condition-select"
                                            value={returnCondition}
                                            onChange={(e) =>
                                                setReturnCondition(
                                                    e.target
                                                        .value as AssetCondition,
                                                )
                                            }
                                        >
                                            {CONDITION_OPTIONS.map((opt) => (
                                                <option key={opt} value={opt}>
                                                    {opt}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="asset-filter-field">
                                        <label htmlFor="post-return-status-select">
                                            Next Asset Status
                                        </label>
                                        <select
                                            id="post-return-status-select"
                                            value={postReturnStatus}
                                            onChange={(e) =>
                                                setPostReturnStatus(
                                                    e.target.value as
                                                        | 'Unassigned'
                                                        | 'Maintenance',
                                                )
                                            }
                                        >
                                            <option value="Unassigned">
                                                Unassigned (Available)
                                            </option>
                                            <option value="Maintenance">
                                                Under Maintenance
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <div className="asset-filter-field">
                                    <label htmlFor="return-notes-input">
                                        Notes (Optional)
                                    </label>
                                    <textarea
                                        id="return-notes-input"
                                        rows={2}
                                        className="assignment-detail__textarea"
                                        value={returnNotes}
                                        onChange={(e) =>
                                            setReturnNotes(e.target.value)
                                        }
                                        placeholder="Add inspection notes or remarks..."
                                    />
                                </div>

                                <div className="assignment-detail__return-actions">
                                    <Button
                                        type="button"
                                        variant="outline-pill"
                                        onClick={() => setReturnFormOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit" variant="primary">
                                        Confirm Return
                                    </Button>
                                </div>
                            </form>
                        )}
                    </div>

                    <footer className="staff-asset-detail__footer">
                        {canRecordReturn && !returnFormOpen && (
                            <>
                                <Button
                                    type="button"
                                    variant="outline-pill"
                                    icon={<RotateCcw size={15} strokeWidth={1.9} />}
                                    onClick={() => setReturnFormOpen(true)}
                                >
                                    Return Asset
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline-pill"
                                    icon={<Repeat size={15} strokeWidth={1.9} />}
                                    onClick={() => {
                                        const assetName =
                                            selectedAssignment.assetName;
                                        returnAssignment(
                                            selectedAssignment.assignId,
                                            matchedAsset?.condition || 'Good',
                                            'Unassigned',
                                            'Returned for reassignment',
                                        );
                                        openNewAssignment({
                                            preselectedAsset: assetName,
                                        });
                                    }}
                                >
                                    Reassign
                                </Button>
                            </>
                        )}
                        <Button
                            type="button"
                            variant="outline-pill"
                            onClick={closeAssignmentDetail}
                        >
                            Close
                        </Button>
                    </footer>
                </div>
            )}
        </dialog>
    );
}
