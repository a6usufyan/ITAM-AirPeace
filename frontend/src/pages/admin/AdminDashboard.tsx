import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Cpu,
    Keyboard,
    Laptop,
    Monitor,
    Mouse,
    Package,
    Plus,
    Printer,
    Projector,
    RadioReceiver,
    Router,
    ScanLine,
    Server,
    Tablet,
    Zap,
} from 'lucide-react';
import {
    AssignmentStatusBadge,
    MaintenanceStatusBadge,
} from '../../components/assets/AssetStatusBadge';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import type { AssetCategory } from '../../types/asset';

function CategoryIcon({ category }: { category: AssetCategory }) {
    const props = { size: 16, strokeWidth: 1.7, 'aria-hidden': true as const };
    switch (category) {
        case 'Laptop':
            return <Laptop {...props} />;
        case 'Monitor':
            return <Monitor {...props} />;
        case 'Desktop':
            return <Cpu {...props} />;
        case 'Keyboard':
            return <Keyboard {...props} />;
        case 'Mouse':
            return <Mouse {...props} />;
        case 'Tablet':
            return <Tablet {...props} />;
        case 'Radio':
            return <RadioReceiver {...props} />;
        case 'Printer':
            return <Printer {...props} />;
        case 'Projector':
            return <Projector {...props} />;
        case 'Router':
            return <Router {...props} />;
        case 'Switch':
            return <Server {...props} />;
        case 'Scanner':
            return <ScanLine {...props} />;
        case 'UPS':
            return <Zap {...props} />;
        default:
            return <Package {...props} />;
    }
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const {
        adminAssets,
        assignments,
        maintenanceRequests,
        staffAssetRequests,
        missingReports,
        openAddAsset,
        openNewAssignment,
        openAssignmentDetail,
        openMaintenanceDetail,
        openAdminAssetRequests,
        openAdminMissingReports,
    } = useStaffWorkspace();

    const metrics = useMemo(() => {
        const totalAssets = adminAssets.length;
        const inUse = adminAssets.filter((a) => a.status === 'In Use').length;
        const unassigned = adminAssets.filter(
            (a) => a.status === 'Unassigned',
        ).length;
        const maintenance = adminAssets.filter(
            (a) => a.status === 'Maintenance',
        ).length;
        const inTransit = adminAssets.filter(
            (a) => a.status === 'In Transit',
        ).length;
        const eol = adminAssets.filter((a) => a.status === 'EOL').length;

        const activeAssignments = assignments.filter(
            (a) => a.status === 'Active',
        ).length;
        const openMaintenance = maintenanceRequests.filter(
            (r) => r.status === 'Open' || r.status === 'Pending',
        ).length;
        const pendingAssetRequests = staffAssetRequests.filter(
            (r) => r.status === 'Pending',
        ).length;
        const missingCount = missingReports.length;

        return {
            totalAssets,
            inUse,
            unassigned,
            maintenance,
            inTransit,
            eol,
            activeAssignments,
            openMaintenance,
            pendingAssetRequests,
            missingCount,
        };
    }, [
        adminAssets,
        assignments,
        maintenanceRequests,
        staffAssetRequests,
        missingReports,
    ]);

    const categoryBreakdown = useMemo(() => {
        const counts = new Map<AssetCategory, number>();
        for (const asset of adminAssets) {
            counts.set(asset.category, (counts.get(asset.category) || 0) + 1);
        }
        return Array.from(counts.entries())
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 7);
    }, [adminAssets]);

    const recentAssignments = useMemo(
        () =>
            [...assignments]
                .sort((a, b) => b.assignOrder - a.assignOrder)
                .slice(0, 5),
        [assignments],
    );

    const recentMaintenance = useMemo(
        () =>
            [...maintenanceRequests]
                .sort((a, b) => b.submittedOrder - a.submittedOrder)
                .slice(0, 5),
        [maintenanceRequests],
    );

    // 5-segment SVG Donut Chart
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const total = Math.max(1, metrics.totalAssets);
    const segments = [
        { key: 'In Use', count: metrics.inUse, color: '#93f5a0' },
        { key: 'Unassigned', count: metrics.unassigned, color: '#cbd5e1' },
        { key: 'Maintenance', count: metrics.maintenance, color: '#f5c249' },
        { key: 'In Transit', count: metrics.inTransit, color: '#60a5fa' },
        { key: 'EOL', count: metrics.eol, color: '#f87171' },
    ];

    let cumulativeOffset = 0;
    const renderedSegments = segments.map((seg) => {
        const arc = (seg.count / total) * circumference;
        const offset = -cumulativeOffset;
        cumulativeOffset += arc;
        return { ...seg, arc, offset };
    });

    return (
        <div className="it-assets-page staff-dashboard-page">
            {/* Page Header */}
            <div className="assets-page-header">
                <h1 className="assets-page-header__title">Dashboard</h1>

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
                        icon={<Plus size={16} strokeWidth={2} />}
                        onClick={() => openNewAssignment()}
                    >
                        New Assignment
                    </Button>
                </div>
            </div>

            {/* Top Summary Row */}
            <section
                className="staff-dash-top"
                aria-label="Organization IT assets and operations overview"
            >
                <article className="staff-dash-card staff-dash-assets-card">
                    <div className="staff-dash-assets-card__left">
                        <div>
                            <h2 className="staff-dash-card__heading">
                                IT Assets
                            </h2>
                            <p className="staff-dash-assets-card__total">
                                {metrics.totalAssets.toLocaleString()}
                            </p>
                            <p className="staff-dash-assets-card__sub">
                                Total IT assets in register
                            </p>
                        </div>

                        <div
                            className="staff-dash-legend admin-dash-legend"
                            aria-label="Asset status breakdown"
                        >
                            <span className="staff-dash-legend__item">
                                <span
                                    className="staff-dash-legend__dot staff-dash-legend__dot--green"
                                    aria-hidden="true"
                                />
                                <span>In Use ({metrics.inUse})</span>
                            </span>
                            <span className="staff-dash-legend__item">
                                <span
                                    className="staff-dash-legend__dot staff-dash-legend__dot--grey"
                                    aria-hidden="true"
                                />
                                <span>Unassigned ({metrics.unassigned})</span>
                            </span>
                            <span className="staff-dash-legend__item">
                                <span
                                    className="staff-dash-legend__dot staff-dash-legend__dot--amber"
                                    aria-hidden="true"
                                />
                                <span>Maintenance ({metrics.maintenance})</span>
                            </span>
                            <span className="staff-dash-legend__item">
                                <span
                                    className="staff-dash-legend__dot staff-dash-legend__dot--blue"
                                    aria-hidden="true"
                                />
                                <span>In Transit ({metrics.inTransit})</span>
                            </span>
                            <span className="staff-dash-legend__item">
                                <span
                                    className="staff-dash-legend__dot staff-dash-legend__dot--red"
                                    aria-hidden="true"
                                />
                                <span>EOL ({metrics.eol})</span>
                            </span>
                        </div>
                    </div>

                    <div className="staff-dash-donut-wrap">
                        <svg
                            width="176"
                            height="176"
                            viewBox="0 0 176 176"
                            className="staff-dash-donut-svg"
                            role="img"
                            aria-label={`Asset status distribution across ${metrics.totalAssets} IT assets`}
                        >
                            <circle
                                cx="88"
                                cy="88"
                                r={radius}
                                fill="none"
                                stroke="#f1f5f9"
                                strokeWidth="22"
                            />
                            {renderedSegments.map((seg) =>
                                seg.count > 0 ? (
                                    <circle
                                        key={seg.key}
                                        cx="88"
                                        cy="88"
                                        r={radius}
                                        fill="none"
                                        stroke={seg.color}
                                        strokeWidth="22"
                                        strokeDasharray={`${seg.arc} ${circumference}`}
                                        strokeDashoffset={seg.offset}
                                        transform="rotate(-90 88 88)"
                                    />
                                ) : null,
                            )}
                        </svg>
                    </div>
                </article>

                {/* Right 2x2 KPI Cards */}
                <div className="staff-dash-kpi-grid">
                    <article
                        className="kpi-stat-card kpi-stat-card--clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => navigate('/assignments')}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                navigate('/assignments');
                            }
                        }}
                    >
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Active Assignments
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {metrics.activeAssignments < 10
                                ? `0${metrics.activeAssignments}`
                                : metrics.activeAssignments.toLocaleString()}
                        </p>
                    </article>

                    <article
                        className="kpi-stat-card kpi-stat-card--clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => navigate('/maintenance')}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                navigate('/maintenance');
                            }
                        }}
                    >
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Open Maintenance Requests
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {metrics.openMaintenance < 10
                                ? `0${metrics.openMaintenance}`
                                : metrics.openMaintenance}
                        </p>
                    </article>

                    <article
                        className="kpi-stat-card kpi-stat-card--clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => openAdminAssetRequests()}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openAdminAssetRequests();
                            }
                        }}
                    >
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Pending Asset Requests
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {metrics.pendingAssetRequests < 10
                                ? `0${metrics.pendingAssetRequests}`
                                : metrics.pendingAssetRequests}
                        </p>
                    </article>

                    <article
                        className="kpi-stat-card kpi-stat-card--clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => openAdminMissingReports()}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openAdminMissingReports();
                            }
                        }}
                    >
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Missing Asset Reports
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {metrics.missingCount < 10
                                ? `0${metrics.missingCount}`
                                : metrics.missingCount}
                        </p>
                    </article>
                </div>
            </section>

            {/* Bottom 3-Column Summary Row */}
            <section
                className="staff-dash-bottom"
                aria-label="Detailed IT asset summaries"
            >
                {/* Assets by Category */}
                <article className="staff-dash-card staff-dash-category-card">
                    <h2 className="staff-dash-card__heading">
                        Assets by Category
                    </h2>

                    {categoryBreakdown.length === 0 ? (
                        <div className="assets-empty-state">
                            <p>No categorized assets yet.</p>
                        </div>
                    ) : (
                        <ul className="staff-dash-category-list">
                            {categoryBreakdown.map(({ category, count }) => (
                                <li
                                    key={category}
                                    className="staff-dash-category-item"
                                >
                                    <span className="staff-dash-category-item__left">
                                        <span className="staff-dash-category-item__icon">
                                            <CategoryIcon category={category} />
                                        </span>
                                        <span className="staff-dash-category-item__name">
                                            {category}
                                        </span>
                                    </span>
                                    <span className="staff-dash-category-item__count">
                                        {count}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </article>

                {/* Recent Assignments */}
                <article className="staff-dash-card staff-dash-table-card">
                    <h2 className="staff-dash-card__heading">
                        Recent Assignments
                    </h2>

                    <div className="staff-dash-mini-table-wrap">
                        {recentAssignments.length === 0 ? (
                            <div className="assets-empty-state">
                                <p>No recent assignments recorded.</p>
                            </div>
                        ) : (
                            <table className="staff-dash-mini-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Assign. ID</th>
                                        <th scope="col">Asset Name</th>
                                        <th scope="col">Assigned To</th>
                                        <th scope="col">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentAssignments.map((item) => (
                                        <tr
                                            key={item.id}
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
                                        >
                                            <td className="is-muted">
                                                {item.assignId}
                                            </td>
                                            <td className="is-primary">
                                                {item.assetName}
                                            </td>
                                            <td>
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
                                            <td>
                                                <AssignmentStatusBadge
                                                    status={item.status}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div className="staff-dash-card__footer">
                        <Button
                            variant="outline-pill"
                            onClick={() => navigate('/assignments')}
                        >
                            View All Assignments
                        </Button>
                    </div>
                </article>

                {/* Recent Maintenance Requests */}
                <article className="staff-dash-card staff-dash-table-card">
                    <h2 className="staff-dash-card__heading">
                        Recent Maintenance Requests
                    </h2>

                    <div className="staff-dash-mini-table-wrap">
                        {recentMaintenance.length === 0 ? (
                            <div className="assets-empty-state">
                                <p>No recent maintenance requests.</p>
                            </div>
                        ) : (
                            <table className="staff-dash-mini-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Request ID</th>
                                        <th scope="col">Affected Asset</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Date Submitted</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentMaintenance.map((req) => (
                                        <tr
                                            key={req.id}
                                            className="is-clickable-row"
                                            tabIndex={0}
                                            onClick={() =>
                                                openMaintenanceDetail(req)
                                            }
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
                                            <td className="is-muted">
                                                {req.requestId}
                                            </td>
                                            <td className="is-primary">
                                                {req.affectedAsset}
                                            </td>
                                            <td>
                                                <MaintenanceStatusBadge
                                                    status={req.status}
                                                />
                                            </td>
                                            <td className="is-nowrap">
                                                {req.dateSubmitted}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div className="staff-dash-card__footer">
                        <Button
                            variant="outline-pill"
                            onClick={() => navigate('/maintenance')}
                        >
                            View All Maintenance
                        </Button>
                    </div>
                </article>
            </section>
        </div>
    );
}
