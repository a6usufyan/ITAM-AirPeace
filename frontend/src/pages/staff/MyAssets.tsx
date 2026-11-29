import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Info, Plus, X } from 'lucide-react';
import AssetToolbar from '../../components/assets/AssetToolbar';
import StaffAssetGrid from '../../components/staff/StaffAssetGrid';
import StaffAssetTable from '../../components/staff/StaffAssetTable';
import Button from '../../components/ui/Button';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import type {
    AssetFilterState,
    SortOption,
    ViewMode,
} from '../../types/asset';

const ViewAssetRequestsIcon = () => (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect
            x="3"
            y="2.5"
            width="10"
            height="11.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
        />
        <path
            d="M5.5 2.5V3.2C5.5 3.64183 5.85817 4 6.3 4H9.7C10.1418 4 10.5 3.64183 10.5 3.2V2.5"
            stroke="currentColor"
            strokeWidth="1.3"
        />
    </svg>
);

const INITIAL_STAFF_FILTERS: AssetFilterState = {
    status: 'All',
    category: 'All',
    condition: 'All',
    warranty: 'All',
    dateFrom: '',
    dateTo: '',
    departmentLocation: 'All',
};

function formatTwoDigits(count: number): string {
    return count < 10 ? `0${count}` : String(count);
}

export default function MyAssets() {
    const {
        staffAssets,
        staffAssetRequests,
        openReportFault,
        openReportMissing,
        openStaffAssetDetail,
        openRequestAsset,
        openViewAssetRequests,
    } = useStaffWorkspace();

    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recents');
    const [filters, setFilters] = useState<AssetFilterState>(
        INITIAL_STAFF_FILTERS,
    );
    const [filtersOpen, setFiltersOpen] = useState(false);

    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => {
            setNoticeMessage(null);
        }, 4200);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const total = staffAssets.length;
        const inUse = staffAssets.filter((a) => a.status === 'In Use').length;
        const underMaintenance = staffAssets.filter(
            (a) => a.status === 'Maintenance',
        ).length;
        const pendingAssetRequests = staffAssetRequests.filter(
            (r) => r.status === 'Pending',
        ).length;

        return [
            { id: 'total', label: 'Total Assets', value: formatTwoDigits(total) },
            { id: 'in-use', label: 'In Use', value: formatTwoDigits(inUse) },
            {
                id: 'maintenance',
                label: 'Under Maintenance',
                value: formatTwoDigits(underMaintenance),
            },
            {
                id: 'pending-requests',
                label: 'Pending Asset Requests',
                value: formatTwoDigits(pendingAssetRequests),
            },
        ];
    }, [staffAssets, staffAssetRequests]);

    const pendingRequestsCount = useMemo(
        () => staffAssetRequests.filter((r) => r.status === 'Pending').length,
        [staffAssetRequests],
    );

    const filteredAssets = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const filtered = staffAssets.filter((asset) => {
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

            if (!query) return true;

            const searchable = [
                asset.assetId,
                asset.gridAssetId || '',
                asset.serialNo,
                asset.name,
                asset.category,
                asset.status,
                asset.assignedDate,
                asset.condition,
                asset.location,
            ]
                .join(' ')
                .toLowerCase();

            return searchable.includes(query);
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
                    return b.assignedOrder - a.assignedOrder;
            }
        });
    }, [staffAssets, searchQuery, filters, sortBy]);

    const handleResetFilters = () => {
        setFilters(INITIAL_STAFF_FILTERS);
    };

    const totalCount = filteredAssets.length;
    const summaryText =
        totalCount === 0
            ? 'Showing 0 of 0 Assets'
            : `Showing 1-${totalCount} of ${totalCount} Assets`;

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
                <h1 className="assets-page-header__title">My Assets</h1>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<Plus size={16} strokeWidth={2} />}
                        onClick={openRequestAsset}
                    >
                        Request an Asset
                    </Button>

                    <div className="btn-notification-wrap">
                        <Button
                            variant="outline-pill"
                            icon={<ViewAssetRequestsIcon />}
                            onClick={() => openViewAssetRequests()}
                        >
                            View Asset Requests
                        </Button>
                        {pendingRequestsCount > 0 && (
                            <span
                                className="btn-notification-badge"
                                aria-label={`${pendingRequestsCount} pending asset requests`}
                            >
                                {pendingRequestsCount}
                            </span>
                        )}
                    </div>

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
                ariaLabel="My Assets summary metrics"
            />

            {/* Main White Card Container */}
            <section
                className="assets-main-card"
                aria-label="My Assets inventory"
            >
                <AssetToolbar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    filters={filters}
                    onFiltersChange={setFilters}
                    onResetFilters={handleResetFilters}
                    filtersOpen={filtersOpen}
                    onToggleFilters={() => setFiltersOpen((prev) => !prev)}
                    showDepartmentLocation={false}
                />

                <div className="assets-main-card__body">
                    {viewMode === 'table' ? (
                        <StaffAssetTable
                            assets={filteredAssets}
                            onSelectAsset={openStaffAssetDetail}
                        />
                    ) : (
                        <StaffAssetGrid
                            assets={filteredAssets}
                            onSelectAsset={openStaffAssetDetail}
                            onReportFault={(assetName) =>
                                openReportFault(assetName)
                            }
                            onReportMissing={(assetName) =>
                                openReportMissing(assetName)
                            }
                            onActionFeedback={(msg) => setNoticeMessage(msg)}
                        />
                    )}
                </div>

                <footer
                    className="asset-pagination"
                    aria-label="My Assets count summary"
                >
                    <div className="asset-pagination__summary">
                        {summaryText}
                    </div>
                </footer>
            </section>
        </div>
    );
}
