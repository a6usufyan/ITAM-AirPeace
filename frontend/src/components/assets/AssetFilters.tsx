import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, RotateCcw } from 'lucide-react';
import type {
    AssetCategory,
    AssetCondition,
    AssetFilterState,
    AssetStatus,
} from '../../types/asset';

const STATUS_OPTIONS: Array<AssetStatus | 'All'> = [
    'All',
    'In Use',
    'Unassigned',
    'Maintenance',
    'In Transit',
    'EOL',
];

const CATEGORY_OPTIONS: Array<AssetCategory | 'All'> = [
    'All',
    'Desktop',
    'Keyboard',
    'Laptop',
    'Monitor',
    'Mouse',
    'Printer',
    'Projector',
    'Radio',
    'Router',
    'Scanner',
    'Switch',
    'Tablet',
    'UPS',
];

const CONDITION_OPTIONS: Array<AssetCondition | 'All'> = [
    'All',
    'Excellent',
    'Good',
    'Bad',
    'Damaged',
];

const DEPARTMENT_LOCATION_OPTIONS: string[] = [
    'All',
    'Help Desk, LGW',
    'Concord Station, Lagos',
    'SV Lounge, MMIA',
    'SM Office, MMIA',
    'GS Store, LGW',
    'Call Centre II, Lagos',
    'MCC, Concord station',
    'Engineering, NAF Wing, MMIA',
    'Accounting, Minimah Estate',
    'IT Store, HQ',
    'Call Centre I, Ikeja',
    'Safety, Minimah Estate',
    'Check In, MMIA',
    'Audit Office, HQ',
];

interface CustomSelectFieldProps<T extends string> {
    label: string;
    value: T;
    options: T[];
    onChange: (val: T) => void;
}

function CustomSelectField<T extends string>({
    label,
    value,
    options,
    onChange,
}: CustomSelectFieldProps<T>) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        if (open) {
            document.addEventListener('mousedown', handleOutside);
            document.addEventListener('keydown', handleEsc);
        }
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [open]);

    return (
        <div className="asset-filter-field" ref={ref}>
            <span className="asset-filter-field__label">{label}</span>
            <div className="filter-custom-select">
                <button
                    type="button"
                    className={`filter-custom-select__trigger ${
                        open ? 'is-open' : ''
                    }`}
                    onClick={() => setOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                >
                    <span>{value}</span>
                    <ChevronDown
                        size={14}
                        className={`filter-custom-select__chevron ${
                            open ? 'is-open' : ''
                        }`}
                    />
                </button>

                {open && (
                    <ul className="filter-custom-select__menu" role="listbox">
                        {options.map((opt) => {
                            const selected = opt === value;
                            return (
                                <li
                                    key={opt}
                                    role="option"
                                    aria-selected={selected}
                                >
                                    <button
                                        type="button"
                                        className={`filter-custom-select__option ${
                                            selected ? 'is-selected' : ''
                                        }`}
                                        onClick={() => {
                                            onChange(opt);
                                            setOpen(false);
                                        }}
                                    >
                                        {opt}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}

interface AssetFiltersProps {
    filters: AssetFilterState;
    onChange: (filters: AssetFilterState) => void;
    onReset: () => void;
    showDepartmentLocation?: boolean;
}

export default function AssetFilters({
    filters,
    onChange,
    onReset,
    showDepartmentLocation = true,
}: AssetFiltersProps) {
    const hasActiveFilters =
        filters.status !== 'All' ||
        filters.category !== 'All' ||
        filters.condition !== 'All' ||
        filters.warranty !== 'All' ||
        filters.dateFrom.trim() !== '' ||
        filters.dateTo.trim() !== '' ||
        filters.departmentLocation !== 'All';

    return (
        <div
            className="asset-filters-panel"
            role="region"
            aria-label="Filter Assets"
        >
            <div className="asset-filters-panel__header">
                <span className="asset-filters-panel__title">Filter Assets</span>
                {hasActiveFilters && (
                    <div className="asset-filters-panel__actions">
                        <button
                            type="button"
                            className="asset-filters-panel__reset"
                            onClick={onReset}
                        >
                            <RotateCcw size={13} />
                            <span>Reset</span>
                        </button>
                    </div>
                )}
            </div>

            <div
                className={`asset-filters-row ${
                    showDepartmentLocation
                        ? 'asset-filters-row--admin'
                        : 'asset-filters-row--staff'
                }`}
            >
                <CustomSelectField
                    label="Status"
                    value={filters.status}
                    options={STATUS_OPTIONS}
                    onChange={(val) =>
                        onChange({
                            ...filters,
                            status: val,
                        })
                    }
                />

                <CustomSelectField
                    label="Asset Category"
                    value={filters.category}
                    options={CATEGORY_OPTIONS}
                    onChange={(val) =>
                        onChange({
                            ...filters,
                            category: val,
                        })
                    }
                />

                <CustomSelectField
                    label="Condition"
                    value={filters.condition}
                    options={CONDITION_OPTIONS}
                    onChange={(val) =>
                        onChange({
                            ...filters,
                            condition: val,
                        })
                    }
                />

                {/* Date Range (From / To) */}
                <div className="asset-filter-field asset-filter-field--daterange">
                    <span className="asset-filter-field__label">
                        Date Range
                    </span>
                    <div className="filter-daterange-pair">
                        <div className="filter-date-box">
                            <input
                                type="text"
                                className="filter-date-box__input"
                                placeholder="From"
                                value={filters.dateFrom}
                                onChange={(e) =>
                                    onChange({
                                        ...filters,
                                        dateFrom: e.target.value,
                                    })
                                }
                                aria-label="Date range from"
                            />
                            <Calendar
                                size={14}
                                className="filter-date-box__icon"
                                aria-hidden="true"
                            />
                        </div>

                        <div className="filter-date-box">
                            <input
                                type="text"
                                className="filter-date-box__input"
                                placeholder="To"
                                value={filters.dateTo}
                                onChange={(e) =>
                                    onChange({
                                        ...filters,
                                        dateTo: e.target.value,
                                    })
                                }
                                aria-label="Date range to"
                            />
                            <Calendar
                                size={14}
                                className="filter-date-box__icon"
                                aria-hidden="true"
                            />
                        </div>
                    </div>
                </div>

                {showDepartmentLocation && (
                    <CustomSelectField
                        label="Department/Location"
                        value={filters.departmentLocation}
                        options={DEPARTMENT_LOCATION_OPTIONS}
                        onChange={(val) =>
                            onChange({
                                ...filters,
                                departmentLocation: val,
                            })
                        }
                    />
                )}
            </div>
        </div>
    );
}
