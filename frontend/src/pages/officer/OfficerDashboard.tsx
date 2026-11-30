import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AlertTriangle,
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
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import {
    filterAssetRequestsForDepartment,
    filterAssetsForDepartment,
    filterAssignmentsForDepartment,
    filterMaintenanceForDepartment,
} from '../../data/officerScope';
import type { AssetCategory } from '../../types/asset';

function padTwo(value: number): string {
    return value < 10 ? `0${value}` : String(value);
}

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

export default function OfficerDashboard() {
    const navigate = useNavigate();
    const {
        officerDepartment,
        adminAssets,
        assignments,
        maintenanceRequests,
        staffAssetRequests,
        openNewAssignment,
        openReportFault,
        openAssignmentDetail,
        openMaintenanceDetail,
        openAdminAssetRequests,
    } = useStaffWorkspace();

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

    const deptAssetRequests = useMemo(
        () =>
            filterAssetRequestsForDepartment(
                staffAssetRequests,
                officerDepartment,
            ),
        [staffAssetRequests, officerDepartment],
    );

    const metrics = useMemo(() => {
        const total = deptAssets.length;
        const inUse = deptAssets.filter((a) => a.status === 'In Use').length;
        const unassigned = deptAssets.filter(
            (a) => a.status === 'Unassigned',
        ).length;
        const maintenance = deptAssets.filter(
            (a) => a.status === 'Maintenance',
        ).length;
        const inTransit = deptAssets.filter(
            (a) => a.status === 'In Transit',
        ).length;
        const eol = deptAssets.filter((a) => a.status === 'EOL').length;

        const activeAssignments = deptAssignments.filter(
            (a) => a.status === 'Active',
        ).length;
        const openMaintenance = deptMaintenance.filter(
            (r) => r.status === 'Open' || r.status === 'Pending',
        ).length;
        const requestsToClear = deptAssetRequests.filter(
            (r) => r.status === 'Pending',
        ).length;

        return {
            total,
            inUse,
            unassigned,
            maintenance,
            inTransit,
            eol,
            activeAssignments,
            openMaintenance,
            requestsToClear,
        };
    }, [deptAssets, deptAssignments, deptMaintenance, deptAssetRequests]);

    const categoryBreakdown = useMemo(() => {
        const counts = new Map<AssetCategory, number>();
        deptAssets.forEach((a) => {
            counts.set(a.category, (counts.get(a.category) || 0) + 1);
        });
        return Array.from(counts.entries())
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);
    }, [deptAssets]);

    const recentAssignments = useMemo(
        () =>
            [...deptAssignments]
                .sort((a, b) => b.assignOrder - a.assignOrder)
                .slice(0, 5),
        [deptAssignments],
    );

    const recentMaintenance = useMemo(
        () =>
            [...deptMaintenance]
                .sort((a, b) => b.submittedOrder - a.submittedOrder)
                .slice(0, 5),
        [deptMaintenance],
    );

    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const total = Math.max(1, metrics.total);
    const segments = [
        { key: 'In Use', count: metrics.inUse, color: '#93f5a0' },
        { key: 'Unassigned', count: metrics.unassigned, color: '#cbd5e1' },
        { key: 'Maintenance', count: metrics.maintenance, color: '#f5c249' },
        { key: 'In Transit', count: metrics.inTransit, color: '#60a5fa' },
        { key: 'EOL', count: metrics.eol, color: '#f87171' },
    ];
    let offsetAcc = 0;
    const renderedSegments = segments.map((seg) => {
        const arc = (seg.count / total) * circumference;
        const offset = -offsetAcc;
        offsetAcc += arc;
        return { ...seg, arc, offset };
    });

    return (
        <div className="it-assets-page staff-dashboard-page">
            {/* Page Header */}
            <div className="assets-page-header">
                <div className="officer-title-group">
                    <h1 className="assets-page-header__title">Dashboard</h1>
                    <Badge tone="blue">{officerDepartment}</Badge>
                </div>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<Plus size={16} strokeWidth={2} />}
                        onClick={() => openNewAssignment()}
                    >
                        New Assignment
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

            {/* Top Summary Row */}
            <section
                className="staff-dash-top"
                aria-label={`${officerDepartment} assets and requests overview`}
            >
                <article className="staff-dash-card staff-dash-assets-card">
                    <div className="staff-dash-assets-card__left">
                        <div>
                            <h2 className="staff-dash-card__heading">
                                Department Assets
                            </h2>
                            <p className="staff-dash-assets-card__total">
                                {padTwo(metrics.total)}
                            </p>
                            <p className="staff-dash-assets-card__sub">
                                Assets scoped to {officerDepartment}
                            </p>
                        </div>

                        <div className="staff-dash-legend admin-dash-legend">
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
                            aria-label={`${officerDepartment} asset status breakdown`}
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
                        onClick={() => navigate('/officer/assignments')}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                navigate('/officer/assignments');
                            }
                        }}
                    >
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Active Assignments
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.activeAssignments)}
                        </p>
                    </article>

                    <article
                        className="kpi-stat-card kpi-stat-card--clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => navigate('/officer/assets')}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                navigate('/officer/assets');
                            }
                        }}
                    >
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Under Maintenance
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.maintenance)}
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
                                Asset Requests to Clear
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.requestsToClear)}
                        </p>
                    </article>

                    <article
                        className="kpi-stat-card kpi-stat-card--clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => navigate('/officer/maintenance')}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                navigate('/officer/maintenance');
                            }
                        }}
                    >
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Open Maintenance Requests
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.openMaintenance)}
                        </p>
                    </article>
                </div>
            </section>

            {/* Bottom 3-Column Row */}
            <section
                className="staff-dash-bottom"
                aria-label="Detailed departmental summaries"
            >
                <article className="staff-dash-card staff-dash-category-card">
                    <h2 className="staff-dash-card__heading">
                        Assets by Category
                    </h2>

                    {categoryBreakdown.length === 0 ? (
                        <div className="assets-empty-state">
                            <p>No categorized assets in this department.</p>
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

                <article className="staff-dash-card staff-dash-table-card">
                    <h2 className="staff-dash-card__heading">
                        Recent Department Assignments
                    </h2>

                    <div className="staff-dash-mini-table-wrap">
                        {recentAssignments.length === 0 ? (
                            <div className="assets-empty-state">
                                <p>No recent department assignments.</p>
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
                            onClick={() => navigate('/officer/assignments')}
                        >
                            View All Assignments
                        </Button>
                    </div>
                </article>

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
                            onClick={() => navigate('/officer/maintenance')}
                        >
                            View All Maintenance
                        </Button>
                    </div>
                </article>
            </section>
        </div>
    );
}
