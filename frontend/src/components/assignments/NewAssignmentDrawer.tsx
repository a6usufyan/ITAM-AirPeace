import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, ChevronLeft, Sparkles } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    ASSIGNABLE_ASSETS,
    ASSIGNABLE_DEPARTMENTS,
    ASSIGNABLE_PERSONNEL,
} from '../../data/mockAssignments';
import type { AssignmentRecord } from '../../types/asset';
import DrawerSuccessState from '../ui/DrawerSuccessState';

type AssignmentTargetType = 'Personnel' | 'Department';

export default function NewAssignmentDrawer() {
    const { newAssignmentOpen, closeNewAssignment, addAssignment } =
        useStaffWorkspace();

    const dialogRef = useRef<HTMLDialogElement>(null);

    const [assignmentType, setAssignmentType] =
        useState<AssignmentTargetType>('Personnel');
    const [selectedAssetName, setSelectedAssetName] = useState('');
    const [selectedTargetName, setSelectedTargetName] = useState('');
    const [submittedAssignment, setSubmittedAssignment] =
        useState<AssignmentRecord | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (newAssignmentOpen && !dialog.open) {
            dialog.showModal();
        } else if (!newAssignmentOpen && dialog.open) {
            dialog.close();
        }
    }, [newAssignmentOpen]);

    const selectedAsset = useMemo(
        () => ASSIGNABLE_ASSETS.find((a) => a.name === selectedAssetName) || null,
        [selectedAssetName],
    );

    const selectedPersonnel = useMemo(
        () =>
            assignmentType === 'Personnel'
                ? ASSIGNABLE_PERSONNEL.find((p) => p.name === selectedTargetName) ||
                  null
                : null,
        [assignmentType, selectedTargetName],
    );

    const selectedDepartment = useMemo(
        () =>
            assignmentType === 'Department'
                ? ASSIGNABLE_DEPARTMENTS.find(
                      (d) => d.name === selectedTargetName,
                  ) || null
                : null,
        [assignmentType, selectedTargetName],
    );

    const resetForm = () => {
        setAssignmentType('Personnel');
        setSelectedAssetName('');
        setSelectedTargetName('');
        setSubmittedAssignment(null);
    };

    const handleClose = () => {
        resetForm();
        closeNewAssignment();
    };

    const handleTypeChange = (nextType: AssignmentTargetType) => {
        if (nextType === assignmentType) return;
        setAssignmentType(nextType);
        setSelectedTargetName('');
    };

    const handleFillSample = () => {
        if (assignmentType === 'Personnel') {
            setSelectedAssetName('Lenovo ThinkPad E14');
            setSelectedTargetName('Mubarak Lawan');
        } else {
            setSelectedAssetName('HP LaserJet Pro M225');
            setSelectedTargetName('Ground Ops Dept.');
        }
    };

    const isFormValid =
        selectedAsset !== null &&
        (selectedPersonnel !== null || selectedDepartment !== null);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedAsset) return;

        if (assignmentType === 'Personnel' && selectedPersonnel) {
            const created = addAssignment({
                assetName: selectedAsset.name,
                serialNo: selectedAsset.serialNo,
                assignedTo: {
                    type: 'employee',
                    name: selectedPersonnel.name,
                    initials: selectedPersonnel.initials,
                    avatarColor: selectedPersonnel.avatarColor,
                },
                department: selectedPersonnel.department,
                location: selectedPersonnel.location,
            });
            setSubmittedAssignment(created);
        } else if (assignmentType === 'Department' && selectedDepartment) {
            const created = addAssignment({
                assetName: selectedAsset.name,
                serialNo: selectedAsset.serialNo,
                assignedTo: {
                    type: 'department',
                    name: selectedDepartment.name,
                },
                department: selectedDepartment.name,
                location: selectedDepartment.location,
            });
            setSubmittedAssignment(created);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className="fault-drawer-dialog"
            aria-labelledby="new-assignment-drawer-title"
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
                        onClick={handleClose}
                        aria-label="Close New Assignment drawer"
                    >
                        <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <h2
                        id="new-assignment-drawer-title"
                        className="fault-drawer__title"
                    >
                        New Assignment
                    </h2>
                    {!submittedAssignment && (
                        <button
                            type="button"
                            className="fault-drawer__sample-btn"
                            onClick={handleFillSample}
                            title="Pre-fill with a sample assignment"
                        >
                            <Sparkles size={13} />
                            <span>Fill Sample</span>
                        </button>
                    )}
                </header>

                {submittedAssignment ? (
                    <DrawerSuccessState
                        title="Asset Assigned Successfully!"
                        referenceLabel="Assignment ID"
                        referenceId={submittedAssignment.assignId}
                        primaryActionLabel="View Assigned Asset"
                        onPrimaryAction={handleClose}
                        onClose={handleClose}
                    />
                ) : (
                    <form className="fault-drawer__body" onSubmit={handleSubmit}>
                        <div className="drawer-type-group">
                            <p className="drawer-type-group__label">
                                Assignment Type
                            </p>
                            <div
                                className="drawer-type-tabs"
                                role="tablist"
                                aria-label="Assignment type"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={
                                        assignmentType === 'Personnel'
                                    }
                                    className={`drawer-type-tab ${
                                        assignmentType === 'Personnel'
                                            ? 'is-active'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        handleTypeChange('Personnel')
                                    }
                                >
                                    Personnel
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={
                                        assignmentType === 'Department'
                                    }
                                    className={`drawer-type-tab ${
                                        assignmentType === 'Department'
                                            ? 'is-active'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        handleTypeChange('Department')
                                    }
                                >
                                    Department
                                </button>
                            </div>
                        </div>

                        <div className="fault-drawer__fields">
                            {/* Asset Select */}
                            <div
                                className={`fault-field ${
                                    selectedAssetName ? 'has-value' : ''
                                }`}
                            >
                                {selectedAssetName && (
                                    <label
                                        htmlFor="assign-asset-select"
                                        className="fault-field__floating-label"
                                    >
                                        Asset
                                    </label>
                                )}
                                <div className="fault-field__select-wrap">
                                    <select
                                        id="assign-asset-select"
                                        className={`fault-field__control fault-field__select ${
                                            !selectedAssetName
                                                ? 'is-placeholder'
                                                : ''
                                        }`}
                                        value={selectedAssetName}
                                        onChange={(e) =>
                                            setSelectedAssetName(e.target.value)
                                        }
                                        aria-label="Asset"
                                    >
                                        <option value="" disabled>
                                            Asset
                                        </option>
                                        {ASSIGNABLE_ASSETS.map((asset) => (
                                            <option
                                                key={asset.name}
                                                value={asset.name}
                                            >
                                                {asset.name}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown
                                        size={15}
                                        className="fault-field__chevron"
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>

                            {/* Auto-populated Asset Metadata (2x2 Grid) */}
                            <div className="drawer-two-col-grid">
                                <div className="fault-field">
                                    {selectedAsset && (
                                        <span className="fault-field__floating-label">
                                            Asset Category
                                        </span>
                                    )}
                                    <input
                                        type="text"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={selectedAsset?.category || ''}
                                        placeholder="Asset Category"
                                        aria-label="Asset Category"
                                    />
                                </div>

                                <div className="fault-field">
                                    {selectedAsset && (
                                        <span className="fault-field__floating-label">
                                            Current Status
                                        </span>
                                    )}
                                    <input
                                        type="text"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={
                                            selectedAsset?.currentStatus || ''
                                        }
                                        placeholder="Current Status"
                                        aria-label="Current Status"
                                    />
                                </div>

                                <div className="fault-field">
                                    {selectedAsset && (
                                        <span className="fault-field__floating-label">
                                            Serial Number
                                        </span>
                                    )}
                                    <input
                                        type="text"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={selectedAsset?.serialNo || ''}
                                        placeholder="Serial Number"
                                        aria-label="Serial Number"
                                    />
                                </div>

                                <div className="fault-field">
                                    {selectedAsset && (
                                        <span className="fault-field__floating-label">
                                            Current Location
                                        </span>
                                    )}
                                    <input
                                        type="text"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={
                                            selectedAsset?.currentLocation || ''
                                        }
                                        placeholder="Current Location"
                                        aria-label="Current Location"
                                    />
                                </div>
                            </div>

                            {/* Assign To Select */}
                            <div
                                className={`fault-field fault-field--section-gap ${
                                    selectedTargetName ? 'has-value' : ''
                                }`}
                            >
                                {selectedTargetName && (
                                    <label
                                        htmlFor="assign-to-select"
                                        className="fault-field__floating-label"
                                    >
                                        Assign To
                                    </label>
                                )}
                                <div className="fault-field__select-wrap">
                                    <select
                                        id="assign-to-select"
                                        className={`fault-field__control fault-field__select ${
                                            !selectedTargetName
                                                ? 'is-placeholder'
                                                : ''
                                        }`}
                                        value={selectedTargetName}
                                        onChange={(e) =>
                                            setSelectedTargetName(
                                                e.target.value,
                                            )
                                        }
                                        aria-label="Assign To"
                                    >
                                        <option value="" disabled>
                                            Assign To
                                        </option>
                                        {assignmentType === 'Personnel'
                                            ? ASSIGNABLE_PERSONNEL.map(
                                                  (person) => (
                                                      <option
                                                          key={person.name}
                                                          value={person.name}
                                                      >
                                                          {person.name}
                                                      </option>
                                                  ),
                                              )
                                            : ASSIGNABLE_DEPARTMENTS.map(
                                                  (dept) => (
                                                      <option
                                                          key={dept.name}
                                                          value={dept.name}
                                                      >
                                                          {dept.name}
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

                            {/* Target Details (Personnel vs Department) */}
                            {assignmentType === 'Personnel' ? (
                                <>
                                    <div className="drawer-two-col-grid">
                                        <div className="fault-field">
                                            {selectedPersonnel && (
                                                <span className="fault-field__floating-label">
                                                    Employee ID
                                                </span>
                                            )}
                                            <input
                                                type="text"
                                                readOnly
                                                className="fault-field__control fault-field__readonly"
                                                value={
                                                    selectedPersonnel?.employeeId ||
                                                    ''
                                                }
                                                placeholder="Employee ID"
                                                aria-label="Employee ID"
                                            />
                                        </div>

                                        <div className="fault-field">
                                            {selectedPersonnel && (
                                                <span className="fault-field__floating-label">
                                                    Department
                                                </span>
                                            )}
                                            <input
                                                type="text"
                                                readOnly
                                                className="fault-field__control fault-field__readonly"
                                                value={
                                                    selectedPersonnel?.department ||
                                                    ''
                                                }
                                                placeholder="Department"
                                                aria-label="Department"
                                            />
                                        </div>
                                    </div>

                                    <div className="fault-field">
                                        {selectedPersonnel && (
                                            <span className="fault-field__floating-label">
                                                Employee Location
                                            </span>
                                        )}
                                        <input
                                            type="text"
                                            readOnly
                                            className="fault-field__control fault-field__readonly"
                                            value={
                                                selectedPersonnel?.location ||
                                                ''
                                            }
                                            placeholder="Employee Location"
                                            aria-label="Employee Location"
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="fault-field">
                                        {selectedDepartment && (
                                            <span className="fault-field__floating-label">
                                                Department Officer
                                            </span>
                                        )}
                                        <input
                                            type="text"
                                            readOnly
                                            className="fault-field__control fault-field__readonly"
                                            value={
                                                selectedDepartment?.officer ||
                                                ''
                                            }
                                            placeholder="Department Officer"
                                            aria-label="Department Officer"
                                        />
                                    </div>

                                    <div className="fault-field">
                                        {selectedDepartment && (
                                            <span className="fault-field__floating-label">
                                                Department Location
                                            </span>
                                        )}
                                        <input
                                            type="text"
                                            readOnly
                                            className="fault-field__control fault-field__readonly"
                                            value={
                                                selectedDepartment?.location ||
                                                ''
                                            }
                                            placeholder="Department Location"
                                            aria-label="Department Location"
                                        />
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="fault-drawer__actions fault-drawer__actions--compact">
                            <button
                                type="button"
                                className="fault-drawer__btn fault-drawer__btn--discard"
                                onClick={handleClose}
                            >
                                Discard
                            </button>
                            <button
                                type="submit"
                                className={`fault-drawer__btn fault-drawer__btn--submit ${
                                    isFormValid ? 'is-ready' : ''
                                }`}
                                disabled={!isFormValid}
                            >
                                Confirm Assignment
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </dialog>
    );
}
