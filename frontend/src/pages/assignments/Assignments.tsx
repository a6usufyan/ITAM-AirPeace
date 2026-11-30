import { useEffect, useMemo, useRef, useState } from 'react';
import {
    ClipboardList,
    Info,
    MoreHorizontal,
    Plus,
    RefreshCw,
    RotateCcw,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import AssetPagination from '../../components/assets/AssetPagination';
import { AssignmentStatusBadge } from '../../components/assets/AssetStatusBadge';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Dropdown, { type DropdownOption } from '../../components/ui/Dropdown';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import SearchInput from '../../components/ui/SearchInput';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    TOTAL_ASSIGNMENT_PAGES,
    TOTAL_ASSIGNMENTS_COUNT,
} from '../../data/mockAssignments';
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
    { value: 'category', label: 'Department' },
    { value: 'status', label: 'Status' },
];

const STATUS_OPTIONS: Array<AssignmentStatus | 'All'> = [
    'All',
    'Active',
    'Returned',
];

const PAGE_SIZE = 14;
const BASE_TOTAL = 9893;
const BASE_ACTIVE = 8191;
const BASE_RETURNED = 1702;
const BASE_RECENT = 201;

export default function Assignments() {
    const {
        assignments,
        staffAssetRequests,
        openNewAssignment,
        openAssignmentDetail,
        openAdminAssetRequests,
    } = useStaffWorkspace();

    const pendingAssetRequestCount = useMemo(
        () => staffAssetRequests.filter((r) => r.status === 'Pending').length,
        [staffAssetRequests],
    );

    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recents');
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState<AssignmentStatus | 'All'>(
        'All',
    );
    const [departmentFilter, setDepartmentFilter] = useState<string>('All');
    const [currentPage, setCurrentPage] = useState(1);

    const [moreOptionsOpen, setMoreOptionsOpen] = useState(false);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
    const moreMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => {
            setNoticeMessage(null);
        }, 4200);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (
                moreMenuRef.current &&
                !moreMenuRef.current.contains(event.target as Node)
            ) {
                setMoreOptionsOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMoreOptionsOpen(false);
            }
        };

        if (moreOptionsOpen) {
            document.addEventListener('mousedown', handleOutsideClick);
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [moreOptionsOpen]);

    const addedCount = Math.max(0, assignments.length - 14);

    const kpiItems: KpiStatItem[] = useMemo(
        () => [
            {
                id: 'total-assignments',
                label: 'Total Assignments',
                value: (BASE_TOTAL + addedCount).toLocaleString(),
            },
            {
                id: 'active-assignments',
                label: 'Active Assignments',
                value: (BASE_ACTIVE + addedCount).toLocaleString(),
            },
            {
                id: 'returned-assets',
                label: 'Returned Assets',
                value: BASE_RETURNED.toLocaleString(),
            },
            {
                id: 'recent-assignments',
                label: 'Recent Assignments',
                sublabel: 'Last 30 days',
                value: (BASE_RECENT + addedCount).toLocaleString(),
            },
        ],
        [addedCount],
    );

    const departmentOptions = useMemo(() => {
        const unique = Array.from(
            new Set(assignments.map((item) => item.department)),
        ).sort();
        return ['All', ...unique];
    }, [assignments]);

    const activeFilterCount = [
        statusFilter !== 'All',
        departmentFilter !== 'All',
    ].filter(Boolean).length;

    const hasActiveQueryOrFilters =
        searchQuery.trim() !== '' || activeFilterCount > 0;

    const filteredAssignments = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const filtered = assignments.filter((item) => {
            if (statusFilter !== 'All' && item.status !== statusFilter) {
                return false;
            }
            if (
                departmentFilter !== 'All' &&
                item.department !== departmentFilter
            ) {
                return false;
            }

            if (!query) return true;

            const searchable = [
                item.assignId,
                item.serialNo,
                item.assetName,
                item.assignedTo.name,
                item.department,
                item.location,
                item.assignDate,
                item.assignedBy.name,
                item.status,
            ]
                .join(' ')
                .toLowerCase();

            return searchable.includes(query);
        });

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'name-asc':
                    return a.assetName.localeCompare(b.assetName);
                case 'category':
                    return a.department.localeCompare(b.department);
                case 'status':
                    return a.status.localeCompare(b.status);
                case 'recents':
                default:
                    return b.assignOrder - a.assignOrder;
            }
        });
    }, [assignments, searchQuery, statusFilter, departmentFilter, sortBy]);

    const totalPages = hasActiveQueryOrFilters
        ? Math.max(1, Math.ceil(filteredAssignments.length / PAGE_SIZE))
        : TOTAL_ASSIGNMENT_PAGES;

    const paginatedAssignments = useMemo(() => {
        if (hasActiveQueryOrFilters) {
            const start = (currentPage - 1) * PAGE_SIZE;
            return filteredAssignments.slice(start, start + PAGE_SIZE);
        }

        if (currentPage === 1) {
            return filteredAssignments.slice(0, PAGE_SIZE);
        }

        const offset = (currentPage - 1) % Math.max(1, filteredAssignments.length);
        return [
            ...filteredAssignments.slice(offset, offset + PAGE_SIZE),
            ...filteredAssignments.slice(0, offset),
        ].slice(0, PAGE_SIZE);
    }, [filteredAssignments, currentPage, hasActiveQueryOrFilters]);

    const paginationSummary = useMemo(() => {
        if (hasActiveQueryOrFilters) {
            const total = filteredAssignments.length;
            if (total === 0) return 'Showing 0 of 0 Assignments';
            const start = (currentPage - 1) * PAGE_SIZE + 1;
            const end = Math.min(currentPage * PAGE_SIZE, total);
            return `Showing ${start}-${end} of ${total} Assignments`;
        }

        if (currentPage === 1) {
            return `Showing 1-1,000 of ${TOTAL_ASSIGNMENTS_COUNT.toLocaleString()} Assets`;
        }
        const rangeStart = (currentPage - 1) * 1000 + 1;
        const rangeEnd = Math.min(currentPage * 1000, TOTAL_ASSIGNMENTS_COUNT);
        return `Showing ${rangeStart.toLocaleString()}-${rangeEnd.toLocaleString()} of ${TOTAL_ASSIGNMENTS_COUNT.toLocaleString()} Assets`;
    }, [hasActiveQueryOrFilters, filteredAssignments.length, currentPage]);

    const handleResetFilters = () => {
        setStatusFilter('All');
        setDepartmentFilter('All');
        setSearchQuery('');
        setSortBy('recents');
        setCurrentPage(1);
    };

    const handleExportCsv = () => {
        const header = 'Assign. ID,Serial No.,Asset Name,Assigned To,Department,Location,Assign. Date,Assigned By,Status';
        const rows = filteredAssignments.map((item) =>
            [
                item.assignId,
                item.serialNo,
                `"${item.assetName.replace(/"/g, '""')}"`,
                `"${item.assignedTo.name.replace(/"/g, '""')}"`,
                `"${item.department.replace(/"/g, '""')}"`,
                `"${item.location.replace(/"/g, '""')}"`,
                `"${item.assignDate}"`,
                `"${item.assignedBy.name.replace(/"/g, '""')}"`,
                item.status,
            ].join(','),
        );
        const blob = new Blob([[header, ...rows].join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'itam-assignments-export.csv';
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(
            `Exported ${filteredAssignments.length} assignments to CSV.`,
        );
    };

    const triggerPlaceholderAction = (featureName: string) => {
        setMoreOptionsOpen(false);
        setNoticeMessage(
            `${featureName} workflow is coming soon and will be enabled once its specification is supplied.`,
        );
    };

    return (
        <div className="it-assets-page">
            {noticeMessage && (
                <div
                    className="placeholder-toast"
                    role="status"
                    aria-live="polite"
                >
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

            {/* Page Heading and Action Toolbar */}
            <div className="assets-page-header">
                <h1 className="assets-page-header__title">Assignments</h1>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<Plus size={16} strokeWidth={2} />}
                        onClick={() => openNewAssignment()}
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
                        {pendingAssetRequestCount > 0 && (
                            <span
                                className="staff-requests-btn__badge"
                                aria-label={`${pendingAssetRequestCount} pending asset requests`}
                            >
                                {pendingAssetRequestCount}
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

                    <div className="more-options-wrap" ref={moreMenuRef}>
                        <Button
                            variant="icon-circle"
                            aria-label="More options"
                            aria-haspopup="menu"
                            aria-expanded={moreOptionsOpen}
                            onClick={() =>
                                setMoreOptionsOpen((prev) => !prev)
                            }
                        >
                            <MoreHorizontal size={16} strokeWidth={2} />
                        </Button>

                        {moreOptionsOpen && (
                            <div className="more-options-menu" role="menu">
                                <button
                                    type="button"
                                    className="more-options-menu__item"
                                    role="menuitem"
                                    onClick={() => {
                                        handleResetFilters();
                                        setMoreOptionsOpen(false);
                                        setNoticeMessage(
                                            'Assignments view and filters reset.',
                                        );
                                    }}
                                >
                                    <RefreshCw size={14} />
                                    <span>Reset Filters & Sort</span>
                                </button>
                                <button
                                    type="button"
                                    className="more-options-menu__item"
                                    role="menuitem"
                                    onClick={() =>
                                        triggerPlaceholderAction(
                                            'Bulk Assignment Actions',
                                        )
                                    }
                                >
                                    <Info size={14} />
                                    <span>Bulk Actions (Coming Soon)</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* KPI Summary Cards */}
            <KpiStatGrid
                items={kpiItems}
                ariaLabel="Assignments summary metrics"
            />

            {/* Main White Card Container */}
            <section
                className="assets-main-card"
                aria-label="Asset Assignments table"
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
                                ariaLabel="Search assignments"
                            />
                        </div>

                        <div className="asset-toolbar__controls">
                            <Dropdown
                                prefix="Sort by"
                                value={sortBy}
                                options={SORT_OPTIONS}
                                onChange={setSortBy}
                                ariaLabel="Sort assignments by"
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
                                onClick={() =>
                                    setFiltersOpen((prev) => !prev)
                                }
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
                                                setDepartmentFilter('All');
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
                                    <label htmlFor="assign-filter-status">
                                        Status
                                    </label>
                                    <select
                                        id="assign-filter-status"
                                        value={statusFilter}
                                        onChange={(e) => {
                                            setStatusFilter(
                                                e.target.value as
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

                                <div className="asset-filter-field">
                                    <label htmlFor="assign-filter-dept">
                                        Department
                                    </label>
                                    <select
                                        id="assign-filter-dept"
                                        value={departmentFilter}
                                        onChange={(e) => {
                                            setDepartmentFilter(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    >
                                        {departmentOptions.map((dept) => (
                                            <option key={dept} value={dept}>
                                                {dept === 'All'
                                                    ? 'All Departments'
                                                    : dept}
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
                                No assignments match your current search or
                                filter criteria.
                            </p>
                        </div>
                    ) : (
                        <div
                            className="asset-table-wrapper"
                            tabIndex={0}
                            role="region"
                            aria-label="Assignments list table"
                        >
                            <table className="asset-table assignments-table">
                                <thead>
                                    <tr>
                                        <th scope="col" className="col-index">
                                            #
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-assign-id"
                                        >
                                            Assign. ID
                                        </th>
                                        <th scope="col" className="col-serial">
                                            Serial No.
                                        </th>
                                        <th scope="col" className="col-name">
                                            Asset Name
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-assigned"
                                        >
                                            Assigned To
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-department"
                                        >
                                            Department
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-location"
                                        >
                                            Location
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-assign-date"
                                        >
                                            Assign. Date
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-assigned-by"
                                        >
                                            Assigned By
                                        </th>
                                        <th scope="col" className="col-status">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedAssignments.map((item, idx) => (
                                        <tr
                                            key={`${item.id}-${idx}`}
                                            className="is-clickable-row"
                                            tabIndex={0}
                                            onClick={() =>
                                                openAssignmentDetail(item)
                                            }
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === 'Enter' ||
                                                    e.key === ' '
                                                ) {
                                                    e.preventDefault();
                                                    openAssignmentDetail(item);
                                                }
                                            }}
                                            aria-label={`View details for assignment ${item.assignId}, ${item.assetName}`}
                                        >
                                            <td className="col-index">
                                                {(currentPage - 1) * PAGE_SIZE +
                                                    idx +
                                                    1}
                                            </td>
                                            <td className="col-assign-id">
                                                {item.assignId}
                                            </td>
                                            <td className="col-serial">
                                                {item.serialNo}
                                            </td>
                                            <td className="col-name">
                                                <span className="cell-asset-name">
                                                    {item.assetName}
                                                </span>
                                            </td>
                                            <td className="col-assigned">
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
                                            <td className="col-department">
                                                <span
                                                    className="cell-truncate"
                                                    title={item.department}
                                                >
                                                    {item.department}
                                                </span>
                                            </td>
                                            <td className="col-location">
                                                <span
                                                    className="cell-truncate"
                                                    title={item.location}
                                                >
                                                    {item.location}
                                                </span>
                                            </td>
                                            <td className="col-assign-date">
                                                {item.assignDate}
                                            </td>
                                            <td className="col-assigned-by">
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
                                            <td className="col-status">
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
