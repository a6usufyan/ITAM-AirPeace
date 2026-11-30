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

export default function AdminReports() {
    const {
        adminAssets,
        assignments,
        maintenanceRequests,
        missingReports,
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

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const totalAssets = adminAssets.length;
        const activeAssignments = assignments.filter(
            (a) => a.status === 'Active',
        ).length;
        const warrantyExposure = adminAssets.filter(
            (a) => a.warranty === 'Expiring' || a.warranty === 'Expired',
        ).length;
        const openMaintenance = maintenanceRequests.filter(
            (m) => m.status === 'Open' || m.status === 'Pending',
        ).length;

        return [
            {
                id: 'rep-total',
                label: 'Total IT Assets',
                value: totalAssets.toLocaleString(),
            },
            {
                id: 'rep-active',
                label: 'Active Assignments',
                value: activeAssignments.toLocaleString(),
            },
            {
                id: 'rep-warranty',
                label: 'Warranty Expiring / Expired',
                value:
                    warrantyExposure < 10
                        ? `0${warrantyExposure}`
                        : String(warrantyExposure),
            },
            {
                id: 'rep-maint',
                label: 'Open Maintenance Requests',
                value:
                    openMaintenance < 10
                        ? `0${openMaintenance}`
                        : String(openMaintenance),
            },
        ];
    }, [adminAssets, assignments, maintenanceRequests]);

    const statusRows = useMemo(() => {
        const total = Math.max(1, adminAssets.length);
        return ALL_STATUSES.map((status) => {
            const count = adminAssets.filter((a) => a.status === status).length;
            return {
                status,
                count,
                pct: Math.round((count / total) * 100),
            };
        });
    }, [adminAssets]);

    const categoryRows = useMemo(() => {
        const counts = new Map<AssetCategory, number>();
        adminAssets.forEach((a) => {
            counts.set(a.category, (counts.get(a.category) || 0) + 1);
        });
        const sorted = Array.from(counts.entries())
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);
        const max = Math.max(1, sorted[0]?.count || 1);
        return sorted.map((row) => ({
            ...row,
            pct: Math.round((row.count / max) * 100),
        }));
    }, [adminAssets]);

    const conditionCounts = useMemo(
        () =>
            ALL_CONDITIONS.map((condition) => ({
                condition,
                count: adminAssets.filter((a) => a.condition === condition)
                    .length,
            })),
        [adminAssets],
    );

    const warrantyCounts = useMemo(
        () =>
            ALL_WARRANTIES.map((warranty) => ({
                warranty,
                count: adminAssets.filter((a) => a.warranty === warranty)
                    .length,
            })),
        [adminAssets],
    );

    const opsSummary = useMemo(() => {
        const activeAssign = assignments.filter(
            (a) => a.status === 'Active',
        ).length;
        const returnedAssign = assignments.filter(
            (a) => a.status === 'Returned',
        ).length;
        const openMaint = maintenanceRequests.filter(
            (m) => m.status === 'Open',
        ).length;
        const pendingMaint = maintenanceRequests.filter(
            (m) => m.status === 'Pending',
        ).length;
        const closedMaint = maintenanceRequests.filter(
            (m) => m.status === 'Closed',
        ).length;
        const activeMissing = missingReports.filter(
            (r) => (r.status || 'Open') !== 'Resolved',
        ).length;

        return {
            activeAssign,
            returnedAssign,
            openMaint,
            pendingMaint,
            closedMaint,
            activeMissing,
        };
    }, [assignments, maintenanceRequests, missingReports]);

    const departmentRows = useMemo(() => {
        const deptSet = new Set<string>();
        assignments.forEach((a) => deptSet.add(a.department));
        adminAssets.forEach((a) => {
            if (a.department) deptSet.add(a.department);
            else if (a.assignedTo?.type === 'department')
                deptSet.add(a.assignedTo.name);
        });

        return Array.from(deptSet)
            .sort()
            .map((dept) => {
                const deptAssignments = assignments.filter(
                    (a) => a.department === dept,
                );
                const activeCount = deptAssignments.filter(
                    (a) => a.status === 'Active',
                ).length;
                const deptMaint = maintenanceRequests.filter(
                    (m) =>
                        (m.department || 'MCC Dept.') === dept &&
                        m.status !== 'Closed',
                ).length;
                const deptAssets = adminAssets.filter(
                    (a) =>
                        a.department === dept ||
                        a.assignedTo?.name === dept ||
                        deptAssignments.some((as) => as.serialNo === a.serialNo),
                );
                return {
                    department: dept,
                    totalAssets: deptAssets.length,
                    inUse: deptAssets.filter((a) => a.status === 'In Use')
                        .length,
                    maintenance: deptAssets.filter(
                        (a) => a.status === 'Maintenance',
                    ).length,
                    activeAssignments: activeCount,
                    openRequests: deptMaint,
                };
            });
    }, [adminAssets, assignments, maintenanceRequests]);

    const handleExportReport = () => {
        const lines: string[] = [
            `Air Peace ITAM — Reports & Analytics (${rangeLabel})`,
            '',
            'Department,Total Assets,In Use,Under Maintenance,Active Assignments,Open Maintenance Requests',
            ...departmentRows.map((row) =>
                [
                    `"${row.department}"`,
                    row.totalAssets,
                    row.inUse,
                    row.maintenance,
                    row.activeAssignments,
                    row.openRequests,
                ].join(','),
            ),
        ];
        const blob = new Blob([lines.join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `itam-analytics-report-${dateRange}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(
            `Exported Reports & Analytics (${rangeLabel}) to CSV.`,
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
                <h1 className="assets-page-header__title">
                    Reports &amp; Analytics
                </h1>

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
                            ariaLabel="Select reporting period"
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

            {/* KPI Summary Cards */}
            <KpiStatGrid
                items={kpiItems}
                ariaLabel="Reports and analytics summary metrics"
            />

            {/* 2x2 Analytics Grid */}
            <section
                className="reports-analytics-grid"
                aria-label="Organization analytics breakdown"
            >
                {/* 1. Assets by Status */}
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

                {/* 2. Assets by Category */}
                <article className="staff-dash-card reports-card">
                    <div className="reports-card__header">
                        <h2 className="staff-dash-card__heading">
                            Assets by Category
                        </h2>
                        <span className="reports-card__period">Top 6</span>
                    </div>

                    <div className="reports-bar-list">
                        {categoryRows.map((row) => (
                            <div key={row.category} className="reports-bar-row">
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
                </article>

                {/* 3. Condition & Warranty Exposure */}
                <article className="staff-dash-card reports-card">
                    <div className="reports-card__header">
                        <h2 className="staff-dash-card__heading">
                            Condition &amp; Warranty Exposure
                        </h2>
                        <span className="reports-card__period">Inventory</span>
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

                {/* 4. Assignments & Maintenance Summary */}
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
                                <li className="reports-metric-item">
                                    <Badge tone="red">Missing Reports</Badge>
                                    <strong>{opsSummary.activeMissing}</strong>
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

            {/* Departmental Breakdown Table */}
            <section
                className="assets-main-card"
                aria-label="Assets by Department report table"
            >
                <div className="reports-table-header">
                    <h2 className="staff-dash-card__heading">
                        Assets by Department
                    </h2>
                    <span className="reports-card__period">
                        {departmentRows.length} Departments
                    </span>
                </div>

                <div className="assets-main-card__body">
                    <div className="asset-table-wrapper" tabIndex={0}>
                        <table className="asset-table">
                            <thead>
                                <tr>
                                    <th scope="col">Department</th>
                                    <th scope="col">Total Assets</th>
                                    <th scope="col">In Use</th>
                                    <th scope="col">Under Maintenance</th>
                                    <th scope="col">Active Assignments</th>
                                    <th scope="col">Open Requests</th>
                                </tr>
                            </thead>
                            <tbody>
                                {departmentRows.map((row) => (
                                    <tr key={row.department}>
                                        <td>
                                            <span className="cell-asset-name">
                                                {row.department}
                                            </span>
                                        </td>
                                        <td>{row.totalAssets}</td>
                                        <td>{row.inUse}</td>
                                        <td>{row.maintenance}</td>
                                        <td>{row.activeAssignments}</td>
                                        <td>{row.openRequests}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </div>
    );
}
