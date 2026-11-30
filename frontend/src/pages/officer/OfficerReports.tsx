import { useEffect, useMemo, useState } from 'react';
import { Calendar, Info, X } from 'lucide-react';
import {
    AssetConditionBadge,
    AssetStatusBadge,
    AssignmentStatusBadge,
    MaintenanceStatusBadge,
} from '../../components/assets/AssetStatusBadge';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Dropdown, { type DropdownOption } from '../../components/ui/Dropdown';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    filterAssetsForDepartment,
    filterAssignmentsForDepartment,
    filterMaintenanceForDepartment,
} from '../../data/officerScope';
import type {
    AssetCategory,
    AssetCondition,
    AssetStatus,
    WarrantyState,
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

type DateRangeKey = '30d' | '90d' | 'year' | 'all';

const DATE_RANGE_OPTIONS: DropdownOption<DateRangeKey>[] = [
    { value: '30d', label: 'Last 30 Days' },
    { value: '90d', label: 'Last 90 Days' },
    { value: 'year', label: 'This Year' },
    { value: 'all', label: 'All Time' },
];

const STATUS_BAR_COLORS: Record<AssetStatus, string> = {
    'In Use': '#15803d',
    Unassigned: '#8b929e',
    Maintenance: '#d95d16',
    'In Transit': '#1d68e8',
    EOL: '#dc2626',
};

const ALL_STATUSES: AssetStatus[] = [
    'In Use',
    'Unassigned',
    'Maintenance',
    'In Transit',
    'EOL',
];

const ALL_CONDITIONS: AssetCondition[] = [
    'Excellent',
    'Good',
    'Bad',
    'Damaged',
];

const ALL_WARRANTIES: WarrantyState[] = ['Active', 'Expiring', 'Expired'];

function padTwo(val: number): string {
    return val < 10 ? `0${val}` : String(val);
}

export default function OfficerReports() {
    const {
        officerDepartment,
        adminAssets,
        assignments,
        maintenanceRequests,
        openAdminAssetDetail,
    } = useStaffWorkspace();

    const [dateRange, setDateRange] = useState<DateRangeKey>('30d');
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    const rangeLabel =
        DATE_RANGE_OPTIONS.find((o) => o.value === dateRange)?.label ||
        'Last 30 Days';

    const deptAssets = useMemo(
        () =>
            filterAssetsForDepartment(
                adminAssets,
                officerDepartment,
                assignments,
            ),
        [adminAssets, officerDepartment, assignments],
    );

    const deptAssignments = useMemo(
        () => filterAssignmentsForDepartment(assignments, officerDepartment),
        [assignments, officerDepartment],
    );

    const deptMaintenance = useMemo(
        () =>
            filterMaintenanceForDepartment(
                maintenanceRequests,
                officerDepartment,
            ),
        [maintenanceRequests, officerDepartment],
    );

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const total = deptAssets.length;
        const activeAssign = deptAssignments.filter(
            (a) => a.status === 'Active',
        ).length;
        const warrantyExposure = deptAssets.filter(
            (a) => a.warranty === 'Expiring' || a.warranty === 'Expired',
        ).length;
        const openMaint = deptMaintenance.filter(
            (m) => m.status === 'Open' || m.status === 'Pending',
        ).length;

        return [
            {
                id: 'off-rep-total',
                label: 'Department Assets',
                value: padTwo(total),
            },
            {
                id: 'off-rep-assign',
                label: 'Active Assignments',
                value: padTwo(activeAssign),
            },
            {
                id: 'off-rep-war',
                label: 'Warranty Expiring / Expired',
                value: padTwo(warrantyExposure),
            },
            {
                id: 'off-rep-maint',
                label: 'Open Maintenance Requests',
                value: padTwo(openMaint),
            },
        ];
    }, [deptAssets, deptAssignments, deptMaintenance]);

    const statusRows = useMemo(() => {
        const total = Math.max(1, deptAssets.length);
        return ALL_STATUSES.map((status) => {
            const count = deptAssets.filter((a) => a.status === status).length;
            return {
                status,
                count,
                pct: Math.round((count / total) * 100),
            };
        });
    }, [deptAssets]);

    const categoryRows = useMemo(() => {
        const counts = new Map<AssetCategory, number>();
        deptAssets.forEach((a) => {
            counts.set(a.category, (counts.get(a.category) || 0) + 1);
        });
        const sorted = Array.from(counts.entries())
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);
        const max = Math.max(1, sorted[0]?.count || 1);
        return sorted.map((row) => ({
            ...row,
            pct: Math.round((row.count / max) * 100),
        }));
    }, [deptAssets]);

    const conditionCounts = useMemo(
        () =>
            ALL_CONDITIONS.map((condition) => ({
                condition,
                count: deptAssets.filter((a) => a.condition === condition)
                    .length,
            })),
        [deptAssets],
    );

    const warrantyCounts = useMemo(
        () =>
            ALL_WARRANTIES.map((warranty) => ({
                warranty,
                count: deptAssets.filter((a) => a.warranty === warranty).length,
            })),
        [deptAssets],
    );

    const opsSummary = useMemo(
        () => ({
            activeAssign: deptAssignments.filter((a) => a.status === 'Active')
                .length,
            returnedAssign: deptAssignments.filter(
                (a) => a.status === 'Returned',
            ).length,
            openMaint: deptMaintenance.filter((m) => m.status === 'Open')
                .length,
            pendingMaint: deptMaintenance.filter((m) => m.status === 'Pending')
                .length,
            closedMaint: deptMaintenance.filter((m) => m.status === 'Closed')
                .length,
        }),
        [deptAssignments, deptMaintenance],
    );

    const attentionAssets = useMemo(
        () =>
            deptAssets.filter(
                (a) =>
                    a.status === 'Maintenance' ||
                    a.condition === 'Bad' ||
                    a.condition === 'Damaged' ||
                    a.warranty === 'Expiring' ||
                    a.warranty === 'Expired',
            ),
        [deptAssets],
    );

    const handleExportReport = () => {
        const lines = [
            `Air Peace ITAM — ${officerDepartment} Report (${rangeLabel})`,
            '',
            'Asset ID,Asset Name,Category,Status,Condition,Warranty,Location',
            ...deptAssets.map((a) =>
                [
                    a.assetId,
                    `"${a.name.replace(/"/g, '""')}"`,
                    a.category,
                    a.status,
                    a.condition,
                    a.warranty,
                    `"${a.location.replace(/"/g, '""')}"`,
                ].join(','),
            ),
        ];
        const blob = new Blob([lines.join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `itam-department-report-${dateRange}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(
            `Exported ${officerDepartment} report (${rangeLabel}) to CSV.`,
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
                    <h1 className="assets-page-header__title">Reports</h1>
                    <Badge tone="blue">{officerDepartment}</Badge>
                </div>

                <div className="assets-page-header__actions">
                    <div className="reports-range-wrap">
                        <Calendar
                            size={14}
                            strokeWidth={1.9}
                            className="reports-range-wrap__icon"
                            aria-hidden="true"
                        />
                        <Dropdown
                            prefix="Period"
                            value={dateRange}
                            options={DATE_RANGE_OPTIONS}
                            onChange={setDateRange}
                            ariaLabel="Select departmental reporting period"
                        />
                    </div>
                    <Button
                        variant="outline-pill"
                        icon={<ExportIcon />}
                        onClick={handleExportReport}
                    >
                        Export Report
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <KpiStatGrid
                items={kpiItems}
                ariaLabel={`${officerDepartment} report metrics`}
            />

            {/* 2x2 Department Analytics Grid */}
            <section
                className="reports-analytics-grid"
                aria-label={`${officerDepartment} analytics breakdown`}
            >
                <article className="staff-dash-card reports-card">
                    <div className="reports-card__header">
                        <h2 className="staff-dash-card__heading">
                            Assets by Status
                        </h2>
                        <span className="reports-card__period">
                            {rangeLabel}
                        </span>
                    </div>

                    <div className="reports-bar-list">
                        {statusRows.map((row) => (
                            <div key={row.status} className="reports-bar-row">
                                <div className="reports-bar-row__top">
                                    <AssetStatusBadge status={row.status} />
                                    <span className="reports-bar-row__value">
                                        {row.count} ({row.pct}%)
                                    </span>
                                </div>
                                <div className="reports-bar-track">
                                    <div
                                        className="reports-bar-fill"
                                        style={{
                                            width: `${row.pct}%`,
                                            backgroundColor:
                                                STATUS_BAR_COLORS[row.status],
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </article>

                <article className="staff-dash-card reports-card">
                    <div className="reports-card__header">
                        <h2 className="staff-dash-card__heading">
                            Assets by Category
                        </h2>
                        <span className="reports-card__period">
                            {officerDepartment}
                        </span>
                    </div>

                    {categoryRows.length === 0 ? (
                        <p className="admin-asset-history__empty">
                            No categorized assets recorded for this department.
                        </p>
                    ) : (
                        <div className="reports-bar-list">
                            {categoryRows.map((row) => (
                                <div
                                    key={row.category}
                                    className="reports-bar-row"
                                >
                                    <div className="reports-bar-row__top">
                                        <span className="reports-bar-row__label">
                                            {row.category}
                                        </span>
                                        <span className="reports-bar-row__value">
                                            {row.count}
                                        </span>
                                    </div>
                                    <div className="reports-bar-track">
                                        <div
                                            className="reports-bar-fill"
                                            style={{
                                                width: `${row.pct}%`,
                                                backgroundColor: '#0f62fe',
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </article>

                <article className="staff-dash-card reports-card">
                    <div className="reports-card__header">
                        <h2 className="staff-dash-card__heading">
                            Condition &amp; Warranty Exposure
                        </h2>
                        <span className="reports-card__period">
                            {officerDepartment}
                        </span>
                    </div>

                    <div className="reports-split-grid">
                        <div className="reports-split-col">
                            <p className="reports-split-col__title">
                                Asset Condition
                            </p>
                            <ul className="reports-metric-list">
                                {conditionCounts.map((row) => (
                                    <li
                                        key={row.condition}
                                        className="reports-metric-item"
                                    >
                                        <AssetConditionBadge
                                            condition={row.condition}
                                        />
                                        <strong>{row.count}</strong>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="reports-split-col">
                            <p className="reports-split-col__title">
                                Warranty Status
                            </p>
                            <ul className="reports-metric-list">
                                {warrantyCounts.map((row) => (
                                    <li
                                        key={row.warranty}
                                        className="reports-metric-item"
                                    >
                                        <Badge
                                            tone={
                                                row.warranty === 'Active'
                                                    ? 'green'
                                                    : row.warranty ===
                                                        'Expiring'
                                                      ? 'orange'
                                                      : 'red'
                                            }
                                        >
                                            {row.warranty}
                                        </Badge>
                                        <strong>{row.count}</strong>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </article>

                <article className="staff-dash-card reports-card">
                    <div className="reports-card__header">
                        <h2 className="staff-dash-card__heading">
                            Assignments &amp; Maintenance Summary
                        </h2>
                        <span className="reports-card__period">
                            {rangeLabel}
                        </span>
                    </div>

                    <div className="reports-split-grid">
                        <div className="reports-split-col">
                            <p className="reports-split-col__title">
                                Assignments
                            </p>
                            <ul className="reports-metric-list">
                                <li className="reports-metric-item">
                                    <AssignmentStatusBadge status="Active" />
                                    <strong>{opsSummary.activeAssign}</strong>
                                </li>
                                <li className="reports-metric-item">
                                    <AssignmentStatusBadge status="Returned" />
                                    <strong>{opsSummary.returnedAssign}</strong>
                                </li>
                            </ul>
                        </div>

                        <div className="reports-split-col">
                            <p className="reports-split-col__title">
                                Maintenance Requests
                            </p>
                            <ul className="reports-metric-list">
                                <li className="reports-metric-item">
                                    <MaintenanceStatusBadge status="Open" />
                                    <strong>{opsSummary.openMaint}</strong>
                                </li>
                                <li className="reports-metric-item">
                                    <MaintenanceStatusBadge status="Pending" />
                                    <strong>{opsSummary.pendingMaint}</strong>
                                </li>
                                <li className="reports-metric-item">
                                    <MaintenanceStatusBadge status="Closed" />
                                    <strong>{opsSummary.closedMaint}</strong>
                                </li>
                            </ul>
                        </div>
                    </div>
                </article>
            </section>

            {/* Attention Table */}
            <section
                className="assets-main-card"
                aria-label="Department assets requiring attention"
            >
                <div className="reports-table-header">
                    <h2 className="staff-dash-card__heading">
                        Department Assets Requiring Attention
                    </h2>
                    <span className="reports-card__period">
                        {attentionAssets.length}{' '}
                        {attentionAssets.length === 1 ? 'Asset' : 'Assets'}
                    </span>
                </div>

                <div className="assets-main-card__body">
                    {attentionAssets.length === 0 ? (
                        <div className="assets-empty-state">
                            <p>
                                All IT assets in {officerDepartment} are
                                currently in good standing with active
                                warranties.
                            </p>
                        </div>
                    ) : (
                        <div className="asset-table-wrapper" tabIndex={0}>
                            <table className="asset-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Asset ID</th>
                                        <th scope="col">Asset Name</th>
                                        <th scope="col">Category</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Condition</th>
                                        <th scope="col">Warranty</th>
                                        <th scope="col">Location</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attentionAssets.map((asset) => (
                                        <tr
                                            key={asset.id}
                                            className="asset-table__row--clickable"
                                            onClick={() =>
                                                openAdminAssetDetail(asset)
                                            }
                                        >
                                            <td>{asset.assetId}</td>
                                            <td>
                                                <span className="cell-asset-name">
                                                    {asset.name}
                                                </span>
                                            </td>
                                            <td>{asset.category}</td>
                                            <td>
                                                <AssetStatusBadge
                                                    status={asset.status}
                                                />
                                            </td>
                                            <td>
                                                <AssetConditionBadge
                                                    condition={asset.condition}
                                                />
                                            </td>
                                            <td>{asset.warranty}</td>
                                            <td>{asset.location}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
