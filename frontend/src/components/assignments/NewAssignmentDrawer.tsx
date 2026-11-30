import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import { computeInitials, pickAvatarColor } from '../../lib/itamApi';
import type { AssignmentRecord } from '../../types/asset';
import DrawerSuccessState from '../ui/DrawerSuccessState';

type AssignmentTargetType = 'Personnel' | 'Department';

export default function NewAssignmentDrawer() {
    const {
        activeRole,
        officerDepartment,
        newAssignmentOpen,
        newAssignmentPreselect,
        closeNewAssignment,
        addAssignment,
        openAssignmentDetail,
        adminAssets,
        employees,
        departments,
    } = useStaffWorkspace();

    const isDeptOfficer = activeRole === 'Department Officer';

    const livePersonnel = useMemo(
        () =>
            employees
                .filter((u) => u.is_active)
                .map((u) => {
                    const deptRecord = departments.find(
                        (d) => d.id === u.department?.id,
                    );
                    return {
                        id: u.id,
                        name: u.name,
                        employeeId: u.employee_number || `EMP-${u.id}`,
                        department: u.department?.name || 'Unassigned',
                        location:
                            deptRecord?.description ||
                            (u.department?.code
                                ? `${u.department.code} Office, Lagos`
                                : 'Lagos HQ — Ikeja'),
                        initials: computeInitials(u.name),
                        avatarColor: pickAvatarColor(u.id),
                    };
                }),
        [employees, departments],
    );

    const liveDepartments = useMemo(
        () =>
            departments.map((d) => {
                const officer = employees.find(
                    (e) =>
                        e.role?.name === 'Department Officer' &&
                        e.department?.id === d.id,
                );
                return {
                    id: d.id,
                    name: d.name,
                    officer: officer?.name || 'Department Officer',
                    location: d.description || `${d.code} Operations`,
                };
            }),
        [departments, employees],
    );

    const scopedPersonnel = useMemo(() => {
        if (!isDeptOfficer) return livePersonnel;
        return livePersonnel.filter(
            (p) =>
                p.department.toLowerCase() === officerDepartment.toLowerCase(),
        );
    }, [isDeptOfficer, officerDepartment, livePersonnel]);

    const dialogRef = useRef<HTMLDialogElement>(null);

    const [assignmentType, setAssignmentType] =
        useState<AssignmentTargetType>('Personnel');
    const [selectedAssetName, setSelectedAssetName] = useState('');
    const [selectedTargetName, setSelectedTargetName] = useState('');
    const [submittedAssignment, setSubmittedAssignment] =
        useState<AssignmentRecord | null>(null);

    const availableAssets = useMemo(() => {
        const deptKey = officerDepartment.toLowerCase();
        return adminAssets
            .filter((a) => {
                if (a.status !== 'Unassigned') return false;
                if (!isDeptOfficer) return true;
                return (
                    a.location.toLowerCase().includes(deptKey) ||
                    (a.assignedTo?.name.toLowerCase().includes(deptKey) ?? false)
                );
            })
            .map((a) => ({
                id: a.id,
                name: a.name,
                label: `${a.name} (${a.assetId})`,
                category: a.category,
                currentStatus: a.status,
                serialNo: a.serialNo,
                currentLocation: a.location,
            }));
    }, [adminAssets, isDeptOfficer, officerDepartment]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (newAssignmentOpen && !dialog.open) {
            if (newAssignmentPreselect?.targetType) {
                setAssignmentType(newAssignmentPreselect.targetType);
            }
            if (newAssignmentPreselect?.preselectedAsset) {
                const matched = availableAssets.find(
                    (a) =>
                        a.label === newAssignmentPreselect.preselectedAsset ||
                        a.name === newAssignmentPreselect.preselectedAsset,
                );
                setSelectedAssetName(
                    matched?.label || newAssignmentPreselect.preselectedAsset,
                );
            }
            if (newAssignmentPreselect?.preselectedTarget) {
                setSelectedTargetName(newAssignmentPreselect.preselectedTarget);
            }
            dialog.showModal();
        } else if (!newAssignmentOpen && dialog.open) {
            dialog.close();
        }
    }, [newAssignmentOpen, newAssignmentPreselect, availableAssets]);

    const selectedAsset = useMemo(
        () =>
            availableAssets.find(
                (a) =>
                    a.label === selectedAssetName ||
                    a.name === selectedAssetName,
            ) || null,
        [availableAssets, selectedAssetName],
    );

    const selectedPersonnel = useMemo(
        () =>
            assignmentType === 'Personnel'
                ? livePersonnel.find((p) => p.name === selectedTargetName) ||
                  null
                : null,
        [assignmentType, selectedTargetName, livePersonnel],
    );

    const selectedDepartment = useMemo(
        () =>
            assignmentType === 'Department'
                ? liveDepartments.find(
                      (d) => d.name === selectedTargetName,
                  ) || null
                : null,
        [assignmentType, selectedTargetName, liveDepartments],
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

    const isFormValid =
        selectedAsset !== null &&
        (selectedPersonnel !== null || selectedDepartment !== null);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedAsset) return;

        if (assignmentType === 'Personnel' && selectedPersonnel) {
            const created = addAssignment({
                assetId: selectedAsset.id,
                userId: selectedPersonnel.id,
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
                assetId: selectedAsset.id,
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
                </header>

                {submittedAssignment ? (
                    <DrawerSuccessState
                        title="Asset Assigned Successfully!"
                        referenceLabel="Assignment ID"
                        referenceId={submittedAssignment.assignId}
                        primaryActionLabel="View Assigned Asset"
                        onPrimaryAction={() => {
                            const created = submittedAssignment;
                            handleClose();
                            openAssignmentDetail(created);
                        }}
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
                                {isDeptOfficer ? null : (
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
                                )}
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
                                        {availableAssets.map((asset) => (
                                            <option
                                                key={asset.id}
                                                value={asset.label}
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
                                            ? scopedPersonnel.map((person) => (
                                                  <option
                                                      key={person.id}
                                                      value={person.name}
                                                  >
                                                      {person.name}
                                                  </option>
                                              ))
                                            : liveDepartments.map(
                                                  (dept) => (
                                                      <option
                                                          key={dept.id}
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
