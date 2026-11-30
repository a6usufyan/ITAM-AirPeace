import { useEffect, useMemo, useState } from 'react';
import {
    ClipboardList,
    Info,
    Plus,
    RotateCcw,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import AssetPagination from '../../components/assets/AssetPagination';
import { AssignmentStatusBadge } from '../../components/assets/AssetStatusBadge';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Dropdown, { type DropdownOption } from '../../components/ui/Dropdown';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import SearchInput from '../../components/ui/SearchInput';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    filterAssetRequestsForDepartment,
    filterAssignmentsForDepartment,
} from '../../data/officerScope';
import type { AssignmentStatus, SortOption } from '../../types/asset';

const ExportIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
            d="M14 9.5V12.5C14 13.3284 13.3284 14 12.5 14H3.5C2.67157 14 2 13.3284 2 12.5V3.5C2 2.67157 2.67157 2 3.5 2H6.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
        <path
            d="M8.5 7.5L14 2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
        <path
            d="M10 2H14V6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const SORT_OPTIONS: DropdownOption<SortOption>[] = [
    { value: 'recents', label: 'Recents' },
    { value: 'name-asc', label: 'Asset (A-Z)' },
    { value: 'status', label: 'Status' },
];

const STATUS_OPTIONS: Array<AssignmentStatus | 'All'> = [
    'All',
    'Active',
    'Returned',
];

const PAGE_SIZE = 10;

function padTwo(val: number): string {
    return val < 10 ? `0${val}` : String(val);
}

export default function OfficerAssignments() {
    const {
        officerDepartment,
        assignments,
        staffAssetRequests,
        openNewAssignment,
        openAssignmentDetail,
        openAdminAssetRequests,
    } = useStaffWorkspace();

    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recents');
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState<AssignmentStatus | 'All'>(
        'All',
    );
    const [currentPage, setCurrentPage] = useState(1);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    const deptAssignments = useMemo(
        () => filterAssignmentsForDepartment(assignments, officerDepartment),
        [assignments, officerDepartment],
    );

    const deptRequests = useMemo(
        () =>
            filterAssetRequestsForDepartment(
                staffAssetRequests,
                officerDepartment,
            ),
        [staffAssetRequests, officerDepartment],
    );

    const pendingClearanceCount = useMemo(
        () =>
            deptRequests.filter(
                (r) => r.status === 'Pending' && !r.clearedByDeptOfficer,
            ).length,
        [deptRequests],
    );

    const pendingRequestsCount = useMemo(
        () => deptRequests.filter((r) => r.status === 'Pending').length,
        [deptRequests],
    );

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const total = deptAssignments.length;
        const active = deptAssignments.filter(
            (a) => a.status === 'Active',
        ).length;
        const returned = deptAssignments.filter(
            (a) => a.status === 'Returned',
        ).length;
        return [
            {
                id: 'off-assign-total',
                label: 'Total Assignments',
                value: padTwo(total),
            },
            {
                id: 'off-assign-active',
                label: 'Active Assignments',
                value: padTwo(active),
            },
            {
                id: 'off-assign-ret',
                label: 'Returned Assets',
                value: padTwo(returned),
            },
            {
                id: 'off-assign-clear',
                label: 'Pending Clearance',
                value: padTwo(pendingClearanceCount),
            },
        ];
    }, [deptAssignments, pendingClearanceCount]);

    const activeFilterCount = statusFilter !== 'All' ? 1 : 0;

    const filteredAssignments = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = deptAssignments.filter((item) => {
            if (statusFilter !== 'All' && item.status !== statusFilter) {
                return false;
            }
            if (!q) return true;
            return [
                item.assignId,
                item.serialNo,
                item.assetName,
                item.assignedTo.name,
                item.location,
                item.assignDate,
                item.assignedBy.name,
                item.status,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q);
        });

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'name-asc':
                    return a.assetName.localeCompare(b.assetName);
                case 'status':
                    return a.status.localeCompare(b.status);
                case 'recents':
                default:
                    return b.assignOrder - a.assignOrder;
            }
        });
    }, [deptAssignments, searchQuery, statusFilter, sortBy]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredAssignments.length / PAGE_SIZE),
    );
    const paginatedAssignments = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredAssignments.slice(start, start + PAGE_SIZE);
    }, [filteredAssignments, currentPage]);

    const paginationSummary = useMemo(() => {
        const total = filteredAssignments.length;
        if (total === 0) return 'Showing 0 of 0 Assignments';
        const start = (currentPage - 1) * PAGE_SIZE + 1;
        const end = Math.min(currentPage * PAGE_SIZE, total);
        return `Showing ${start}-${end} of ${total} Assignments`;
    }, [filteredAssignments.length, currentPage]);

    const handleExportCsv = () => {
        const header =
            'Assign. ID,Serial No.,Asset Name,Assigned To,Department,Location,Assign. Date,Assigned By,Status';
        const rows = filteredAssignments.map((item) =>
            [
                item.assignId,
                item.serialNo,
                `"${item.assetName.replace(/"/g, '""')}"`,
                `"${item.assignedTo.name.replace(/"/g, '""')}"`,
                `"${item.department}"`,
                `"${item.location.replace(/"/g, '""')}"`,
                `"${item.assignDate}"`,
                `"${item.assignedBy.name}"`,
                item.status,
            ].join(','),
        );
        const blob = new Blob([[header, ...rows].join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'itam-department-assignments.csv';
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(
            `Exported ${filteredAssignments.length} ${officerDepartment} assignments to CSV.`,
        );
    };

    return (
        <div className="it-assets-page">
            {noticeMessage && (
                <div className="placeholder-toast" role="status" aria-live="polite">
                    <Info size={16} className="placeholder-toast__icon" />
                    <span>{noticeMessage}</span>
                    <button
                        type="button"
                        className="placeholder-toast__close"
                        onClick={() => setNoticeMessage(null)}
                        aria-label="Dismiss notification"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* Page Header */}
            <div className="assets-page-header">
                <div className="officer-title-group">
                    <h1 className="assets-page-header__title">Assignments</h1>
                    <Badge tone="blue">{officerDepartment}</Badge>
                </div>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<Plus size={16} strokeWidth={2} />}
                        onClick={() =>
                            openNewAssignment({ targetType: 'Personnel' })
                        }
                    >
                        New Assignment
                    </Button>

                    <Button
                        variant="outline-pill"
                        className="staff-requests-btn"
                        icon={<ClipboardList size={15} strokeWidth={1.9} />}
                        onClick={() => openAdminAssetRequests()}
                    >
                        View Asset Requests
                        {pendingRequestsCount > 0 && (
                            <span
                                className="staff-requests-btn__badge"
                                aria-label={`${pendingRequestsCount} pending asset requests`}
                            >
                                {pendingRequestsCount}
                            </span>
                        )}
                    </Button>

                    <Button
                        variant="outline-pill"
                        icon={<ExportIcon />}
                        onClick={handleExportCsv}
                    >
                        Export
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <KpiStatGrid
                items={kpiItems}
                ariaLabel={`${officerDepartment} assignments summary`}
            />

            {/* Main Card */}
            <section
                className="assets-main-card"
                aria-label={`${officerDepartment} assignments table`}
            >
                <div className="asset-toolbar-section">
                    <div className="asset-toolbar">
                        <div className="asset-toolbar__search">
                            <SearchInput
                                value={searchQuery}
                                onChange={(val) => {
                                    setSearchQuery(val);
                                    setCurrentPage(1);
                                }}
                                placeholder="Search Assignments..."
                                ariaLabel="Search department assignments"
                            />
                        </div>

                        <div className="asset-toolbar__controls">
                            <Dropdown
                                prefix="Sort by"
                                value={sortBy}
                                options={SORT_OPTIONS}
                                onChange={setSortBy}
                                ariaLabel="Sort department assignments"
                            />

                            <Button
                                variant="outline-pill"
                                className={`asset-filters-btn ${
                                    filtersOpen || activeFilterCount > 0
                                        ? 'is-active'
                                        : ''
                                }`}
                                icon={
                                    <SlidersHorizontal
                                        size={15}
                                        strokeWidth={1.9}
                                    />
                                }
                                onClick={() => setFiltersOpen((prev) => !prev)}
                                aria-expanded={filtersOpen}
                            >
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="asset-filters-btn__count">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </Button>
                        </div>
                    </div>

                    {filtersOpen && (
                        <div
                            className="asset-filters-panel"
                            role="region"
                            aria-label="Filter Assignments"
                        >
                            <div className="asset-filters-panel__header">
                                <span className="asset-filters-panel__title">
                                    Filter Assignments
                                </span>
                                <div className="asset-filters-panel__actions">
                                    {activeFilterCount > 0 && (
                                        <button
                                            type="button"
                                            className="asset-filters-panel__reset"
                                            onClick={() => {
                                                setStatusFilter('All');
                                                setCurrentPage(1);
                                            }}
                                        >
                                            <RotateCcw size={13} />
                                            <span>Reset</span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="asset-filters-panel__close"
                                        onClick={() => setFiltersOpen(false)}
                                        aria-label="Close filters"
                                    >
                                        <X size={15} />
                                    </button>
                                </div>
                            </div>

                            <div className="asset-filters-panel__grid asset-filters-panel__grid--two">
                                <div className="asset-filter-field">
                                    <label htmlFor="officer-assign-status">
                                        Status
                                    </label>
                                    <select
                                        id="officer-assign-status"
                                        value={statusFilter}
                                        onChange={(e) => {
                                            setStatusFilter(
                                                e.target
                                                    .value as
                                                    | AssignmentStatus
                                                    | 'All',
                                            );
                                            setCurrentPage(1);
                                        }}
                                    >
                                        {STATUS_OPTIONS.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt === 'All'
                                                    ? 'All Statuses'
                                                    : opt}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="assets-main-card__body">
                    {paginatedAssignments.length === 0 ? (
                        <div className="assets-empty-state">
                            <p>
                                No departmental assignments match your current
                                criteria.
                            </p>
                        </div>
                    ) : (
                        <div className="asset-table-wrapper" tabIndex={0}>
                            <table className="asset-table assignments-table">
                                <thead>
                                    <tr>
                                        <th scope="col" className="col-index">#</th>
                                        <th scope="col">Assign. ID</th>
                                        <th scope="col">Serial No.</th>
                                        <th scope="col">Asset Name</th>
                                        <th scope="col">Assigned To</th>
                                        <th scope="col">Location</th>
                                        <th scope="col">Assign. Date</th>
                                        <th scope="col">Assigned By</th>
                                        <th scope="col">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedAssignments.map((item, idx) => (
                                        <tr
                                            key={`${item.id}-${idx}`}
                                            className="asset-table__row--clickable"
                                            onClick={() =>
                                                openAssignmentDetail(item)
                                            }
                                        >
                                            <td className="col-index">
                                                {(currentPage - 1) * PAGE_SIZE +
                                                    idx +
                                                    1}
                                            </td>
                                            <td>{item.assignId}</td>
                                            <td>{item.serialNo}</td>
                                            <td>
                                                <span className="cell-asset-name">
                                                    {item.assetName}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="assigned-cell">
                                                    <Avatar
                                                        type={
                                                            item.assignedTo.type
                                                        }
                                                        name={
                                                            item.assignedTo.name
                                                        }
                                                        initials={
                                                            item.assignedTo
                                                                .initials
                                                        }
                                                        color={
                                                            item.assignedTo
                                                                .avatarColor
                                                        }
                                                        size="sm"
                                                    />
                                                    <span className="assigned-cell__name">
                                                        {item.assignedTo.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>{item.location}</td>
                                            <td>{item.assignDate}</td>
                                            <td>
                                                <div className="assigned-cell">
                                                    <Avatar
                                                        type="employee"
                                                        name={
                                                            item.assignedBy.name
                                                        }
                                                        initials={
                                                            item.assignedBy
                                                                .initials
                                                        }
                                                        color={
                                                            item.assignedBy
                                                                .avatarColor
                                                        }
                                                        size="sm"
                                                    />
                                                    <span className="assigned-cell__name">
                                                        {item.assignedBy.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <AssignmentStatusBadge
                                                    status={item.status}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <AssetPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    summaryText={paginationSummary}
                    onPageChange={setCurrentPage}
                />
            </section>
        </div>
    );
}
