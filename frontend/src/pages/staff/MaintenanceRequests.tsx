import { useEffect, useMemo, useState } from 'react';
import {
    AlertTriangle,
    Info,
    RotateCcw,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import { MaintenanceStatusBadge } from '../../components/assets/AssetStatusBadge';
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

const TrackRequestIcon = () => (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect
            x="3"
            y="2.2"
            width="10"
            height="11.8"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
        />
        <line
            x1="5.5"
            y1="6.5"
            x2="10.5"
            y2="6.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
        />
        <line
            x1="5.5"
            y1="9.5"
            x2="9.2"
            y2="9.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
        />
    </svg>
);

const SORT_OPTIONS: DropdownOption<SortOption>[] = [
    { value: 'recents', label: 'Recents' },
    { value: 'name-asc', label: 'Asset (A-Z)' },
    { value: 'status', label: 'Status' },
    { value: 'category', label: 'Issue Category' },
];

const STATUS_OPTIONS: Array<MaintenanceRequestStatus | 'All'> = [
    'All',
    'Open',
    'Pending',
    'Closed',
];

export default function MaintenanceRequests() {
    const {
        maintenanceRequests,
        openReportFault,
        openMaintenanceDetail,
    } = useStaffWorkspace();

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const total = maintenanceRequests.length;
        const underReview = maintenanceRequests.filter(
            (r) => r.status === 'Pending',
        ).length;
        const inProgress = maintenanceRequests.filter(
            (r) => r.status === 'Open',
        ).length;
        const resolved = maintenanceRequests.filter(
            (r) => r.status === 'Closed',
        ).length;
        const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
        return [
            { id: 'total', label: 'Total Requests', value: pad(total) },
            {
                id: 'under-review',
                label: 'Under Review',
                value: pad(underReview),
            },
            {
                id: 'in-progress',
                label: 'In Progress',
                value: pad(inProgress),
            },
            { id: 'resolved', label: 'Resolved', value: pad(resolved) },
        ];
    }, [maintenanceRequests]);

    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recents');
    const [filtersOpen, setFiltersOpen] = useState(false);

    const [statusFilter, setStatusFilter] = useState<
        MaintenanceRequestStatus | 'All'
    >('All');
    const [categoryFilter, setCategoryFilter] = useState<
        IssueCategory | 'All'
    >('All');

    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => {
            setNoticeMessage(null);
        }, 4200);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    const activeFilterCount = [
        statusFilter !== 'All',
        categoryFilter !== 'All',
    ].filter(Boolean).length;

    const filteredRequests = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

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

            if (!query) return true;

            const searchable = [
                req.requestId,
                req.affectedAsset,
                req.issueCategory,
                req.description,
                req.status,
                req.dateSubmitted,
            ]
                .join(' ')
                .toLowerCase();

            return searchable.includes(query);
        });

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'name-asc':
                    return a.affectedAsset.localeCompare(b.affectedAsset);
                case 'category':
                    return a.issueCategory.localeCompare(b.issueCategory);
                case 'status':
                    return a.status.localeCompare(b.status);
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
        sortBy,
    ]);

    const handleResetFilters = () => {
        setStatusFilter('All');
        setCategoryFilter('All');
    };

    const totalCount = filteredRequests.length;
    const summaryText =
        totalCount === 0
            ? 'Showing 0 of 0 Requests'
            : `Showing 1-${totalCount} of ${totalCount} Requests`;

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
                <h1 className="assets-page-header__title">
                    Maintenance Requests
                </h1>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<TrackRequestIcon />}
                        onClick={() => {
                            const target =
                                maintenanceRequests.find(
                                    (r) => r.requestId === 'MR09800',
                                ) || maintenanceRequests[0];
                            if (target) {
                                openMaintenanceDetail(target);
                            }
                        }}
                    >
                        Track Maintenance Request
                    </Button>

                    <Button
                        variant="outline-pill"
                        icon={<AlertTriangle size={15} strokeWidth={1.9} />}
                        onClick={() => openReportFault()}
                    >
                        Report Fault
                    </Button>
                </div>
            </div>

            {/* KPI Summary Cards */}
            <KpiStatGrid
                items={kpiItems}
                ariaLabel="Maintenance Requests summary metrics"
            />

            {/* Main White Card Container */}
            <section
                className="assets-main-card"
                aria-label="Maintenance Requests inventory"
            >
                <div className="asset-toolbar-section">
                    <div className="asset-toolbar">
                        <div className="asset-toolbar__search">
                            <SearchInput
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder="Search Request..."
                                ariaLabel="Search maintenance requests"
                            />
                        </div>

                        <div className="asset-toolbar__controls">
                            <Dropdown
                                prefix="Sort by"
                                value={sortBy}
                                options={SORT_OPTIONS}
                                onChange={setSortBy}
                                ariaLabel="Sort maintenance requests by"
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
                                            onClick={handleResetFilters}
                                        >
                                            <RotateCcw size={13} />
                                            <span>Reset all</span>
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
                                    <label htmlFor="maint-filter-status">
                                        Status
                                    </label>
                                    <select
                                        id="maint-filter-status"
                                        value={statusFilter}
                                        onChange={(e) =>
                                            setStatusFilter(
                                                e.target.value as
                                                    | MaintenanceRequestStatus
                                                    | 'All',
                                            )
                                        }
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
                                    <label htmlFor="maint-filter-category">
                                        Issue Category
                                    </label>
                                    <select
                                        id="maint-filter-category"
                                        value={categoryFilter}
                                        onChange={(e) =>
                                            setCategoryFilter(
                                                e.target.value as
                                                    | IssueCategory
                                                    | 'All',
                                            )
                                        }
                                    >
                                        <option value="All">
                                            All Issue Categories
                                        </option>
                                        {ISSUE_CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="assets-main-card__body">
                    {filteredRequests.length === 0 ? (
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
                            aria-label="Maintenance Requests table"
                        >
                            <table className="asset-table maintenance-requests-table">
                                <thead>
                                    <tr>
                                        <th scope="col" className="col-index">
                                            #
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-request-id"
                                        >
                                            Request ID
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-affected-asset"
                                        >
                                            Affected Asset
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-issue-category"
                                        >
                                            Issue Category
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-description"
                                        >
                                            Description
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-maint-status"
                                        >
                                            Status
                                        </th>
                                        <th
                                            scope="col"
                                            className="col-date-submitted"
                                        >
                                            Date Submitted
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRequests.map((req, index) => (
                                        <tr
                                            key={req.id}
                                            className="is-clickable-row"
                                            onClick={() =>
                                                openMaintenanceDetail(req)
                                            }
                                            tabIndex={0}
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === 'Enter' ||
                                                    e.key === ' '
                                                ) {
                                                    e.preventDefault();
                                                    openMaintenanceDetail(req);
                                                }
                                            }}
                                        >
                                            <td className="col-index">
                                                {index + 1}
                                            </td>
                                            <td className="col-request-id">
                                                {req.requestId}
                                            </td>
                                            <td className="col-affected-asset">
                                                <span className="cell-asset-name">
                                                    {req.affectedAsset}
                                                </span>
                                            </td>
                                            <td className="col-issue-category">
                                                {req.issueCategory}
                                            </td>
                                            <td className="col-description">
                                                <span
                                                    className="cell-description-text"
                                                    title={req.description}
                                                >
                                                    {req.description}
                                                </span>
                                            </td>
                                            <td className="col-maint-status">
                                                <MaintenanceStatusBadge
                                                    status={req.status}
                                                />
                                            </td>
                                            <td className="col-date-submitted">
                                                {req.dateSubmitted}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <footer
                    className="asset-pagination"
                    aria-label="Maintenance Requests count summary"
                >
                    <div className="asset-pagination__summary">
                        {summaryText}
                    </div>
                </footer>
            </section>
        </div>
    );
}
