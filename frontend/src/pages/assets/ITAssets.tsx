import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Info,
    MoreHorizontal,
    Plus,
    RefreshCw,
    X,
} from 'lucide-react';
import AssetGrid from '../../components/assets/AssetGrid';
import AssetPagination from '../../components/assets/AssetPagination';
import AssetTable from '../../components/assets/AssetTable';
import AssetToolbar from '../../components/assets/AssetToolbar';
import Button from '../../components/ui/Button';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    TOTAL_ASSETS_COUNT,
    TOTAL_PAGES_COUNT,
} from '../../data/mockAssets';
import type {
    AssetFilterState,
    SortOption,
    ViewMode,
} from '../../types/asset';

/* Custom Import/Export Icons matching the corner-box-arrow icons in Figma */
const ImportIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
            d="M14 9.5V12.5C14 13.3284 13.3284 14 12.5 14H3.5C2.67157 14 2 13.3284 2 12.5V3.5C2 2.67157 2.67157 2 3.5 2H6.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
        <path
            d="M14 2L7.5 8.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
        <path
            d="M7.5 4.5V8.5H11.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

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

const ADMIN_ASSET_KPI_ITEMS: KpiStatItem[] = [
    { id: 'total', label: 'Total Assets', value: '12,345' },
    { id: 'in-use', label: 'In Use', value: '9,876' },
    { id: 'maintenance', label: 'Under Maintenance', value: '1,702' },
    { id: 'unassigned', label: 'Unassigned', value: '825' },
];

const PAGE_SIZE = 17;

export default function ITAssets() {
    const {
        adminAssets,
        openAddAsset,
        openImportAssets,
        openAdminAssetDetail,
    } = useStaffWorkspace();

    const [viewMode, setViewMode] = useState<ViewMode>('table');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recents');
    const [filters, setFilters] = useState<AssetFilterState>(INITIAL_FILTERS);
    const [filtersOpen, setFiltersOpen] = useState(false);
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

    const hasActiveQueryOrFilters =
        searchQuery.trim() !== '' ||
        filters.status !== 'All' ||
        filters.category !== 'All' ||
        filters.condition !== 'All' ||
        filters.warranty !== 'All' ||
        filters.dateFrom.trim() !== '' ||
        filters.dateTo.trim() !== '' ||
        filters.departmentLocation !== 'All';

    const filteredAndSortedAssets = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const filtered = adminAssets.filter((asset) => {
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
            if (
                filters.departmentLocation !== 'All' &&
                !asset.location
                    .toLowerCase()
                    .includes(filters.departmentLocation.toLowerCase())
            ) {
                return false;
            }

            if (!query) return true;

            const searchable = [
                asset.assetId,
                asset.serialNo,
                asset.name,
                asset.gridName || '',
                asset.category,
                asset.status,
                asset.assignedTo?.name || 'Unassigned',
                asset.location,
                asset.condition,
                asset.warranty,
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
                    return b.updatedAtOrder - a.updatedAtOrder;
            }
        });
    }, [adminAssets, searchQuery, filters, sortBy]);

    // Reset to page 1 when filters or search change
    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleFiltersChange = (nextFilters: AssetFilterState) => {
        setFilters(nextFilters);
        setCurrentPage(1);
    };

    const handleResetFilters = () => {
        setFilters(INITIAL_FILTERS);
        setSearchQuery('');
        setSortBy('recents');
        setCurrentPage(1);
    };

    const totalPages = hasActiveQueryOrFilters
        ? Math.max(1, Math.ceil(filteredAndSortedAssets.length / PAGE_SIZE))
        : TOTAL_PAGES_COUNT;

    const paginatedAssets = useMemo(() => {
        if (hasActiveQueryOrFilters) {
            const start = (currentPage - 1) * PAGE_SIZE;
            return filteredAndSortedAssets.slice(start, start + PAGE_SIZE);
        }

        // Default page 1 shows the 17 reference rows; subsequent pages cycle through the mock data
        if (currentPage === 1) {
            return filteredAndSortedAssets.slice(0, PAGE_SIZE);
        }
        const page2Slice = filteredAndSortedAssets.slice(PAGE_SIZE);
        if (currentPage === 2 && page2Slice.length > 0) {
            return page2Slice;
        }
        // For pages 3..14, rotate deterministic slice of mock assets so every page renders realistic rows
        const offset = (currentPage - 1) % 5;
        return [
            ...filteredAndSortedAssets.slice(offset, offset + 12),
            ...filteredAndSortedAssets.slice(0, offset),
        ];
    }, [
        filteredAndSortedAssets,
        currentPage,
        hasActiveQueryOrFilters,
    ]);

    const paginationSummary = useMemo(() => {
        if (hasActiveQueryOrFilters) {
            const total = filteredAndSortedAssets.length;
            if (total === 0) return 'Showing 0 of 0 Assets';
            const start = (currentPage - 1) * PAGE_SIZE + 1;
            const end = Math.min(currentPage * PAGE_SIZE, total);
            return `Showing ${start}-${end} of ${total} Assets`;
        }

        if (currentPage === 1) {
            return `Showing 1-1,000 of ${TOTAL_ASSETS_COUNT.toLocaleString()} Assets`;
        }
        const rangeStart = (currentPage - 1) * 1000 + 1;
        const rangeEnd = Math.min(
            currentPage * 1000,
            TOTAL_ASSETS_COUNT,
        );
        return `Showing ${rangeStart.toLocaleString()}-${rangeEnd.toLocaleString()} of ${TOTAL_ASSETS_COUNT.toLocaleString()} Assets`;
    }, [
        hasActiveQueryOrFilters,
        filteredAndSortedAssets.length,
        currentPage,
    ]);

    const triggerPlaceholderAction = (featureName: string) => {
        setMoreOptionsOpen(false);
        setNoticeMessage(
            `${featureName} workflow is coming soon and will be enabled once its specification is supplied.`,
        );
    };

    const handleExportCsv = () => {
        const header = 'Asset ID,Serial No.,Asset Name,Category,Status,Assigned To,Location,Last Updated,Warranty,Condition';
        const rows = filteredAndSortedAssets.map((a) =>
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
        link.download = 'itam-assets-export.csv';
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(`Exported ${filteredAndSortedAssets.length} IT assets to CSV.`);
    };

    return (
        <div className="it-assets-page">
            {/* Placeholder Notification Toast */}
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
                <h1 className="assets-page-header__title">IT Assets</h1>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<Plus size={16} strokeWidth={2} />}
                        onClick={openAddAsset}
                    >
                        Add Asset
                    </Button>

                    <Button
                        variant="outline-pill"
                        icon={<ImportIcon />}
                        onClick={openImportAssets}
                    >
                        Import Assets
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
                            onClick={() => setMoreOptionsOpen((prev) => !prev)}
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
                                        setNoticeMessage('Asset view and filters reset.');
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
                                        triggerPlaceholderAction('Bulk Asset Actions')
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
                items={ADMIN_ASSET_KPI_ITEMS}
                ariaLabel="IT Assets summary metrics"
            />

            {/* Main White Card Container */}
            <section className="assets-main-card" aria-label="IT Assets inventory">
                <AssetToolbar
                    searchQuery={searchQuery}
                    onSearchChange={handleSearchChange}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    filters={filters}
                    onFiltersChange={handleFiltersChange}
                    onResetFilters={handleResetFilters}
                    filtersOpen={filtersOpen}
                    onToggleFilters={() => setFiltersOpen((prev) => !prev)}
                />

                <div className="assets-main-card__body">
                    {viewMode === 'table' ? (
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
