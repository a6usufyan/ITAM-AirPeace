import { SlidersHorizontal } from 'lucide-react';
import type {
    AssetFilterState,
    SortOption,
    ViewMode,
} from '../../types/asset';
import Button from '../ui/Button';
import Dropdown, { type DropdownOption } from '../ui/Dropdown';
import SearchInput from '../ui/SearchInput';
import AssetFilters from './AssetFilters';

const SORT_OPTIONS: DropdownOption<SortOption>[] = [
    { value: 'recents', label: 'Recents' },
    { value: 'name-asc', label: 'Name (A-Z)' },
    { value: 'name-desc', label: 'Name (Z-A)' },
    { value: 'category', label: 'Category' },
    { value: 'status', label: 'Status' },
];

const VIEW_OPTIONS: DropdownOption<ViewMode>[] = [
    { value: 'table', label: 'Table' },
    { value: 'grid', label: 'Grid' },
];

interface AssetToolbarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    sortBy: SortOption;
    onSortChange: (sort: SortOption) => void;
    viewMode: ViewMode;
    onViewModeChange: (mode: ViewMode) => void;
    filters: AssetFilterState;
    onFiltersChange: (filters: AssetFilterState) => void;
    onResetFilters: () => void;
    filtersOpen: boolean;
    onToggleFilters: () => void;
    showDepartmentLocation?: boolean;
}

export default function AssetToolbar({
    searchQuery,
    onSearchChange,
    sortBy,
    onSortChange,
    viewMode,
    onViewModeChange,
    filters,
    onFiltersChange,
    onResetFilters,
    filtersOpen,
    onToggleFilters,
    showDepartmentLocation = true,
}: AssetToolbarProps) {
    const activeFilterCount = [
        filters.status !== 'All',
        filters.category !== 'All',
        filters.condition !== 'All',
        filters.warranty !== 'All',
        filters.dateFrom.trim() !== '',
        filters.dateTo.trim() !== '',
        filters.departmentLocation !== 'All',
    ].filter(Boolean).length;

    return (
        <div className="asset-toolbar-section">
            <div className="asset-toolbar">
                <div className="asset-toolbar__search">
                    <SearchInput
                        value={searchQuery}
                        onChange={onSearchChange}
                        placeholder="Search IT assets..."
                    />
                </div>

                <div className="asset-toolbar__controls">
                    <Dropdown
                        prefix="Sort by"
                        value={sortBy}
                        options={SORT_OPTIONS}
                        onChange={onSortChange}
                        ariaLabel="Sort assets by"
                    />

                    <Dropdown
                        prefix="View as"
                        value={viewMode}
                        options={VIEW_OPTIONS}
                        onChange={onViewModeChange}
                        ariaLabel="Switch asset view"
                    />

                    <div className="btn-notification-wrap">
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
                            onClick={onToggleFilters}
                            aria-expanded={filtersOpen}
                        >
                            Filters
                        </Button>
                        {activeFilterCount > 0 && (
                            <span className="btn-notification-badge">
                                {activeFilterCount}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {filtersOpen && (
                <AssetFilters
                    filters={filters}
                    onChange={onFiltersChange}
                    onReset={onResetFilters}
                    showDepartmentLocation={showDepartmentLocation}
                />
            )}
        </div>
    );
}
