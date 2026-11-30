import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw, X } from 'lucide-react';
import AssetGrid from '../../components/assets/AssetGrid';
import AssetPagination from '../../components/assets/AssetPagination';
import AssetTable from '../../components/assets/AssetTable';
import AssetToolbar from '../../components/assets/AssetToolbar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import { filterAssetsForDepartment } from '../../data/officerScope';
import type {
    AssetFilterState,
    SortOption,
    ViewMode,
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

const INITIAL_FILTERS: AssetFilterState = {
    status: 'All',
    category: 'All',
    condition: 'All',
    warranty: 'All',
    dateFrom: '',
    dateTo: '',
    departmentLocation: 'All',
};

const PAGE_SIZE = 12;

function padTwo(val: number): string {
    return val < 10 ? `0${val}` : String(val);
}

export default function OfficerAssets() {
    const {
        officerDepartment,
        adminAssets,
        assignments,
        openReportFault,
        openAdminAssetDetail,
    } = useStaffWorkspace();

    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recents');
    const [filters, setFilters] = useState<AssetFilterState>(INITIAL_FILTERS);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    const deptAssets = useMemo(
        () =>
            filterAssetsForDepartment(
                adminAssets,
                officerDepartment,
                assignments,
            ),
        [adminAssets, officerDepartment, assignments],
    );

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const total = deptAssets.length;
        const inUse = deptAssets.filter((a) => a.status === 'In Use').length;
        const maintenance = deptAssets.filter(
            (a) => a.status === 'Maintenance',
        ).length;
        const unassigned = deptAssets.filter(
            (a) => a.status === 'Unassigned',
        ).length;
        return [
            { id: 'off-total', label: 'Department Assets', value: padTwo(total) },
            { id: 'off-inuse', label: 'In Use', value: padTwo(inUse) },
            {
                id: 'off-maint',
                label: 'Under Maintenance',
                value: padTwo(maintenance),
            },
            {
                id: 'off-avail',
                label: 'Available (Unassigned)',
                value: padTwo(unassigned),
            },
        ];
    }, [deptAssets]);

    const filteredAssets = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = deptAssets.filter((asset) => {
            if (filters.status !== 'All' && asset.status !== filters.status) {
                return false;
            }
            if (
                filters.category !== 'All' &&
                asset.category !== filters.category
            ) {
                return false;
            }
            if (
                filters.condition !== 'All' &&
                asset.condition !== filters.condition
            ) {
                return false;
            }
            if (
                filters.warranty !== 'All' &&
                asset.warranty !== filters.warranty
            ) {
                return false;
            }
            if (!q) return true;
            return [
                asset.assetId,
                asset.serialNo,
                asset.name,
                asset.category,
                asset.status,
                asset.assignedTo?.name || 'Unassigned',
                asset.location,
                asset.condition,
                asset.warranty,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q);
        });

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                case 'name-desc':
                    return b.name.localeCompare(a.name);
                case 'category':
                    return a.category.localeCompare(b.category);
                case 'status':
                    return a.status.localeCompare(b.status);
                case 'recents':
                default:
                    return b.updatedAtOrder - a.updatedAtOrder;
            }
        });
    }, [deptAssets, searchQuery, filters, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filteredAssets.length / PAGE_SIZE));
    const paginatedAssets = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredAssets.slice(start, start + PAGE_SIZE);
    }, [filteredAssets, currentPage]);

    const paginationSummary = useMemo(() => {
        const total = filteredAssets.length;
        if (total === 0) return 'Showing 0 of 0 Assets';
        const start = (currentPage - 1) * PAGE_SIZE + 1;
        const end = Math.min(currentPage * PAGE_SIZE, total);
        return `Showing ${start}-${end} of ${total} Assets`;
    }, [filteredAssets.length, currentPage]);

    const handleResetFilters = () => {
        setFilters(INITIAL_FILTERS);
        setSearchQuery('');
        setSortBy('recents');
        setCurrentPage(1);
    };

    const handleExportCsv = () => {
        const header =
            'Asset ID,Serial No.,Asset Name,Category,Status,Assigned To,Location,Last Updated,Warranty,Condition';
        const rows = filteredAssets.map((a) =>
            [
                a.assetId,
                a.serialNo,
                `"${a.name.replace(/"/g, '""')}"`,
                a.category,
                a.status,
                `"${(a.assignedTo?.name || 'Unassigned').replace(/"/g, '""')}"`,
                `"${a.location.replace(/"/g, '""')}"`,
                `"${a.lastUpdated}"`,
                a.warranty,
                a.condition,
            ].join(','),
        );
        const blob = new Blob([[header, ...rows].join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'itam-department-assets.csv';
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(
            `Exported ${filteredAssets.length} ${officerDepartment} assets to CSV.`,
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
                    <h1 className="assets-page-header__title">
                        Departmental Assets
                    </h1>
                    <Badge tone="blue">{officerDepartment}</Badge>
                </div>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<AlertTriangle size={15} strokeWidth={1.9} />}
                        onClick={() => openReportFault()}
                    >
                        Report Fault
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
                ariaLabel={`${officerDepartment} assets summary metrics`}
            />

            {/* Main Card */}
            <section
                className="assets-main-card"
                aria-label={`${officerDepartment} assets inventory`}
            >
                <AssetToolbar
                    searchQuery={searchQuery}
                    onSearchChange={(val) => {
                        setSearchQuery(val);
                        setCurrentPage(1);
                    }}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    filters={filters}
                    onFiltersChange={(next) => {
                        setFilters(next);
                        setCurrentPage(1);
                    }}
                    onResetFilters={handleResetFilters}
                    filtersOpen={filtersOpen}
                    onToggleFilters={() => setFiltersOpen((prev) => !prev)}
                    showDepartmentLocation={false}
                />

                <div className="assets-main-card__body">
                    {paginatedAssets.length === 0 ? (
                        <div className="assets-empty-state">
                            <p>
                                No departmental assets match your current search
                                or filter criteria.
                            </p>
                            <Button
                                variant="outline-pill"
                                icon={<RotateCcw size={14} />}
                                onClick={handleResetFilters}
                            >
                                Reset Filters
                            </Button>
                        </div>
                    ) : viewMode === 'table' ? (
                        <AssetTable
                            assets={paginatedAssets}
                            startIndex={(currentPage - 1) * PAGE_SIZE}
                            onSelectAsset={openAdminAssetDetail}
                        />
                    ) : (
                        <AssetGrid
                            assets={paginatedAssets}
                            onActionFeedback={(msg) => setNoticeMessage(msg)}
                            onSelectAsset={openAdminAssetDetail}
                        />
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
