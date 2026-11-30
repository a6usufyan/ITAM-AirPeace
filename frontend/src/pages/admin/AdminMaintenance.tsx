import { useEffect, useMemo, useState } from 'react';
import {
    AlertCircle,
    Info,
    RotateCcw,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import AssetPagination from '../../components/assets/AssetPagination';
import { MaintenanceStatusBadge } from '../../components/assets/AssetStatusBadge';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Dropdown, { type DropdownOption } from '../../components/ui/Dropdown';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import SearchInput from '../../components/ui/SearchInput';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import { ISSUE_CATEGORIES } from '../../data/mockStaffData';
import type {
    IssueCategory,
    MaintenanceRequestStatus,
    SortOption,
} from '../../types/asset';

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
    { value: 'category', label: 'Category' },
];

const STATUS_OPTIONS: Array<MaintenanceRequestStatus | 'All'> = [
    'All',
    'Open',
    'Pending',
    'Closed',
];

const PAGE_SIZE = 10;

function padTwo(value: number): string {
    return value < 10 ? `0${value}` : String(value);
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminMaintenance() {
    const {
        maintenanceRequests,
        missingReports,
        openMaintenanceDetail,
        openAdminMissingReports,
    } = useStaffWorkspace();

    const activeMissingCount = useMemo(
        () =>
            missingReports.filter((r) => (r.status || 'Open') !== 'Resolved')
                .length,
        [missingReports],
    );

    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recents');
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState<
        MaintenanceRequestStatus | 'All'
    >('All');
    const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'All'>(
        'All',
    );
    const [departmentFilter, setDepartmentFilter] = useState<string>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    const departmentOptions = useMemo(() => {
        const set = new Set<string>(['MCC Dept.']);
        maintenanceRequests.forEach((req) => {
            if (req.department) set.add(req.department);
        });
        return ['All', ...Array.from(set).sort()];
    }, [maintenanceRequests]);

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const total = maintenanceRequests.length;
        const openCount = maintenanceRequests.filter(
            (r) => r.status === 'Open',
        ).length;
        const pendingCount = maintenanceRequests.filter(
            (r) => r.status === 'Pending',
        ).length;
        const closedCount = maintenanceRequests.filter(
            (r) => r.status === 'Closed',
        ).length;

        return [
            { id: 'total-maint', label: 'Total Requests', value: padTwo(total) },
            { id: 'open-maint', label: 'Open Requests', value: padTwo(openCount) },
            { id: 'progress-maint', label: 'In Progress', value: padTwo(pendingCount) },
            { id: 'resolved-maint', label: 'Resolved', value: padTwo(closedCount) },
        ];
    }, [maintenanceRequests]);

    const activeFilterCount = [
        statusFilter !== 'All',
        categoryFilter !== 'All',
        departmentFilter !== 'All',
    ].filter(Boolean).length;

    const filteredRequests = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = maintenanceRequests.filter((req) => {
            if (statusFilter !== 'All' && req.status !== statusFilter) {
                return false;
            }
            if (
                categoryFilter !== 'All' &&
                req.issueCategory !== categoryFilter
            ) {
                return false;
            }
            const dept = req.department || 'MCC Dept.';
            if (departmentFilter !== 'All' && dept !== departmentFilter) {
                return false;
            }
            if (!q) return true;
            return [
                req.requestId,
                req.affectedAsset,
                req.reportedBy || 'Mubarak Lawan',
                dept,
                req.issueCategory,
                req.description,
                req.status,
                req.dateSubmitted,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q);
        });

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'name-asc':
                    return a.affectedAsset.localeCompare(b.affectedAsset);
                case 'status':
                    return a.status.localeCompare(b.status);
                case 'category':
                    return a.issueCategory.localeCompare(b.issueCategory);
                case 'recents':
                default:
                    return b.submittedOrder - a.submittedOrder;
            }
        });
    }, [
        maintenanceRequests,
        searchQuery,
        statusFilter,
        categoryFilter,
        departmentFilter,
        sortBy,
    ]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRequests.length / PAGE_SIZE),
    );
    const paginatedRequests = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredRequests.slice(start, start + PAGE_SIZE);
    }, [filteredRequests, currentPage]);

    const paginationSummary = useMemo(() => {
        const total = filteredRequests.length;
        if (total === 0) return 'Showing 0 of 0 Requests';
        const start = (currentPage - 1) * PAGE_SIZE + 1;
        const end = Math.min(currentPage * PAGE_SIZE, total);
        return `Showing ${start}-${end} of ${total} Requests`;
    }, [filteredRequests.length, currentPage]);

    const handleExportCsv = () => {
        const header =
            'Request ID,Affected Asset,Reported By,Department,Issue Category,Status,Date Submitted';
        const rows = filteredRequests.map((req) =>
            [
                req.requestId,
                `"${req.affectedAsset.replace(/"/g, '""')}"`,
                `"${(req.reportedBy || 'Mubarak Lawan').replace(/"/g, '""')}"`,
                `"${(req.department || 'MCC Dept.').replace(/"/g, '""')}"`,
                `"${req.issueCategory}"`,
                req.status,
                `"${req.dateSubmitted}"`,
            ].join(','),
        );
        const blob = new Blob([[header, ...rows].join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'itam-maintenance-export.csv';
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(
            `Exported ${filteredRequests.length} maintenance requests to CSV.`,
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

            {/* Page Heading and Action Toolbar */}
            <div className="assets-page-header">
                <h1 className="assets-page-header__title">Maintenance</h1>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        className="staff-requests-btn"
                        icon={<AlertCircle size={15} strokeWidth={1.9} />}
                        onClick={() => openAdminMissingReports()}
                    >
                        View Missing Reports
                        {activeMissingCount > 0 && (
                            <span
                                className="staff-requests-btn__badge"
                                aria-label={`${activeMissingCount} active missing asset reports`}
                            >
                                {activeMissingCount}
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

            {/* KPI Summary Cards */}
            <KpiStatGrid
                items={kpiItems}
                ariaLabel="Maintenance requests summary metrics"
            />

            {/* Main White Card Container */}
            <section
                className="assets-main-card"
                aria-label="Organization maintenance requests table"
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
                                placeholder="Search Maintenance..."
                                ariaLabel="Search maintenance requests"
                            />
                        </div>

                        <div className="asset-toolbar__controls">
                            <Dropdown
                                prefix="Sort by"
                                value={sortBy}
                                options={SORT_OPTIONS}
                                onChange={setSortBy}
                                ariaLabel="Sort maintenance requests"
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
                            aria-label="Filter Maintenance Requests"
                        >
                            <div className="asset-filters-panel__header">
                                <span className="asset-filters-panel__title">
                                    Filter Maintenance Requests
                                </span>
                                <div className="asset-filters-panel__actions">
                                    {activeFilterCount > 0 && (
                                        <button
                                            type="button"
                                            className="asset-filters-panel__reset"
                                            onClick={() => {
                                                setStatusFilter('All');
                                                setCategoryFilter('All');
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

                            <div className="asset-filters-panel__grid asset-filters-panel__grid--three">
                                <div className="asset-filter-field">
                                    <label htmlFor="admin-maint-status">
                                        Status
                                    </label>
                                    <select
                                        id="admin-maint-status"
                                        value={statusFilter}
                                        onChange={(e) => {
                                            setStatusFilter(
                                                e.target
                                                    .value as
                                                    | MaintenanceRequestStatus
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
                                    <label htmlFor="admin-maint-category">
                                        Issue Category
                                    </label>
                                    <select
                                        id="admin-maint-category"
                                        value={categoryFilter}
                                        onChange={(e) => {
                                            setCategoryFilter(
                                                e.target.value as
                                                    | IssueCategory
                                                    | 'All',
                                            );
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <option value="All">
                                            All Categories
                                        </option>
                                        {ISSUE_CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="asset-filter-field">
                                    <label htmlFor="admin-maint-dept">
                                        Department
                                    </label>
                                    <select
                                        id="admin-maint-dept"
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
                    {paginatedRequests.length === 0 ? (
                        <div className="assets-empty-state">
                            <p>
                                No maintenance requests match your current
                                search or filter criteria.
                            </p>
                        </div>
                    ) : (
                        <div
                            className="asset-table-wrapper"
                            tabIndex={0}
                            role="region"
                            aria-label="Maintenance requests list table"
                        >
                            <table className="asset-table">
                                <thead>
                                    <tr>
                                        <th scope="col" className="col-index">
                                            #
                                        </th>
                                        <th scope="col">Request ID</th>
                                        <th scope="col">Affected Asset</th>
                                        <th scope="col">Reported By</th>
                                        <th scope="col">Department</th>
                                        <th scope="col">Issue Category</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Date Submitted</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedRequests.map((req, idx) => {
                                        const reporter =
                                            req.reportedBy || 'Mubarak Lawan';
                                        const dept =
                                            req.department || 'MCC Dept.';
                                        return (
                                            <tr
                                                key={req.id}
                                                className="asset-table__row--clickable"
                                                onClick={() =>
                                                    openMaintenanceDetail(req)
                                                }
                                            >
                                                <td className="col-index">
                                                    {(currentPage - 1) *
                                                        PAGE_SIZE +
                                                        idx +
                                                        1}
                                                </td>
                                                <td>{req.requestId}</td>
                                                <td>
                                                    <span className="cell-asset-name">
                                                        {req.affectedAsset}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="assigned-cell">
                                                        <Avatar
                                                            type="employee"
                                                            name={reporter}
                                                            initials={getInitials(
                                                                reporter,
                                                            )}
                                                            color="#f58220"
                                                            size="sm"
                                                        />
                                                        <span className="assigned-cell__name">
                                                            {reporter}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>{dept}</td>
                                                <td>{req.issueCategory}</td>
                                                <td>
                                                    <MaintenanceStatusBadge
                                                        status={req.status}
                                                    />
                                                </td>
                                                <td>{req.dateSubmitted}</td>
                                            </tr>
                                        );
                                    })}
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
