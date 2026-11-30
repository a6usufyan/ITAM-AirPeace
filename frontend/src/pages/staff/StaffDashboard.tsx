import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AlertTriangle,
    Keyboard,
    Laptop,
    Monitor,
    Mouse,
    RadioReceiver,
    Tablet,
    Package,
} from 'lucide-react';
import {
    AssetStatusBadge,
    MaintenanceStatusBadge,
} from '../../components/assets/AssetStatusBadge';
import Button from '../../components/ui/Button';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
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
        case 'Keyboard':
            return <Keyboard {...props} />;
        case 'Mouse':
            return <Mouse {...props} />;
        case 'Tablet':
            return <Tablet {...props} />;
        case 'Radio':
            return <RadioReceiver {...props} />;
        default:
            return <Package {...props} />;
    }
}

const CATEGORY_ORDER: AssetCategory[] = [
    'Laptop',
    'Monitor',
    'Keyboard',
    'Mouse',
    'Tablet',
    'Radio',
];

export default function StaffDashboard() {
    const navigate = useNavigate();
    const {
        staffAssets,
        maintenanceRequests,
        staffAssetRequests,
        openReportFault,
        openStaffAssetDetail,
        openMaintenanceDetail,
    } = useStaffWorkspace();

    const metrics = useMemo(() => {
        const totalAssets = staffAssets.length;
        const inUseCount = staffAssets.filter(
            (a) => a.status === 'In Use',
        ).length;
        const maintenanceCount = staffAssets.filter(
            (a) => a.status === 'Maintenance',
        ).length;

        const pendingMaintenance = maintenanceRequests.filter(
            (r) => r.status === 'Open' || r.status === 'Pending',
        ).length;
        const resolvedMaintenance = maintenanceRequests.filter(
            (r) => r.status === 'Closed',
        ).length;

        const pendingAssetRequests = staffAssetRequests.filter(
            (r) => r.status === 'Pending',
        ).length;
        const resolvedAssetRequests = staffAssetRequests.filter(
            (r) => r.status === 'Closed',
        ).length;

        return {
            totalAssets,
            inUseCount,
            maintenanceCount,
            pendingMaintenance,
            resolvedMaintenance,
            pendingAssetRequests,
            resolvedAssetRequests,
        };
    }, [staffAssets, maintenanceRequests, staffAssetRequests]);

    const categoryBreakdown = useMemo(() => {
        const counts = new Map<AssetCategory, number>();
        for (const asset of staffAssets) {
            counts.set(asset.category, (counts.get(asset.category) || 0) + 1);
        }

        const ordered = CATEGORY_ORDER.filter((cat) => counts.has(cat)).map(
            (cat) => ({
                category: cat,
                count: counts.get(cat) || 0,
            }),
        );

        for (const [cat, count] of counts.entries()) {
            if (!CATEGORY_ORDER.includes(cat)) {
                ordered.push({ category: cat, count });
            }
        }

        return ordered;
    }, [staffAssets]);

    const recentAssets = useMemo(
        () =>
            [...staffAssets]
                .sort((a, b) => b.assignedOrder - a.assignedOrder)
                .slice(0, 5),
        [staffAssets],
    );
    const recentMaintenance = useMemo(
        () =>
            [...maintenanceRequests]
                .sort((a, b) => b.submittedOrder - a.submittedOrder)
                .slice(0, 5),
        [maintenanceRequests],
    );

    // SVG Donut Chart geometry
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const total = Math.max(1, metrics.totalAssets);
    const maintenanceArc = (metrics.maintenanceCount / total) * circumference;
    const inUseArc = (metrics.inUseCount / total) * circumference;

    return (
        <div className="it-assets-page staff-dashboard-page">
            {/* Page Heading and Action */}
            <div className="assets-page-header">
                <h1 className="assets-page-header__title">Dashboard</h1>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<AlertTriangle size={15} strokeWidth={1.9} />}
                        onClick={() => openReportFault()}
                    >
                        Report Fault
                    </Button>
                </div>
            </div>

            {/* Top Summary Bento Row */}
            <section
                className="staff-dash-top"
                aria-label="Staff assets and requests overview"
            >
                {/* My Assets Donut Card */}
                <article className="staff-dash-card staff-dash-assets-card">
                    <div className="staff-dash-assets-card__left">
                        <div>
                            <h2 className="staff-dash-card__heading">
                                My Assets
                            </h2>
                            <p className="staff-dash-assets-card__total">
                                {padTwo(metrics.totalAssets)}
                            </p>
                            <p className="staff-dash-assets-card__sub">
                                Total assigned assets
                            </p>
                        </div>

                        <div
                            className="staff-dash-legend"
                            aria-label="Asset status breakdown"
                        >
                            <span className="staff-dash-legend__item">
                                <span
                                    className="staff-dash-legend__dot staff-dash-legend__dot--green"
                                    aria-hidden="true"
                                />
                                <span>In Use</span>
                            </span>
                            <span className="staff-dash-legend__item">
                                <span
                                    className="staff-dash-legend__dot staff-dash-legend__dot--amber"
                                    aria-hidden="true"
                                />
                                <span>Under Maintenance</span>
                            </span>
                        </div>
                    </div>

                    <div className="staff-dash-donut-wrap">
                        <span className="staff-dash-donut-label staff-dash-donut-label--top">
                            {metrics.maintenanceCount}
                        </span>
                        <svg
                            width="176"
                            height="176"
                            viewBox="0 0 176 176"
                            className="staff-dash-donut-svg"
                            role="img"
                            aria-label={`${metrics.inUseCount} assets in use, ${metrics.maintenanceCount} under maintenance`}
                        >
                            <circle
                                cx="88"
                                cy="88"
                                r={radius}
                                fill="none"
                                stroke="#f1f5f9"
                                strokeWidth="22"
                            />
                            {/* In Use (Green) */}
                            <circle
                                cx="88"
                                cy="88"
                                r={radius}
                                fill="none"
                                stroke="#93f5a0"
                                strokeWidth="22"
                                strokeDasharray={`${inUseArc} ${circumference}`}
                                strokeDashoffset={-maintenanceArc}
                                transform="rotate(-90 88 88)"
                            />
                            {/* Under Maintenance (Amber/Yellow) */}
                            <circle
                                cx="88"
                                cy="88"
                                r={radius}
                                fill="none"
                                stroke="#f5c249"
                                strokeWidth="22"
                                strokeDasharray={`${maintenanceArc} ${circumference}`}
                                strokeDashoffset={0}
                                transform="rotate(-90 88 88)"
                            />
                        </svg>
                        <span className="staff-dash-donut-label staff-dash-donut-label--bottom">
                            {metrics.inUseCount}
                        </span>
                    </div>
                </article>

                {/* Right 2x2 KPI Cards */}
                <div className="staff-dash-kpi-grid">
                    <article className="kpi-stat-card">
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Pending Maintenance Requests
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.pendingMaintenance)}
                        </p>
                    </article>

                    <article className="kpi-stat-card">
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Pending Asset Requests
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.pendingAssetRequests)}
                        </p>
                    </article>

                    <article className="kpi-stat-card">
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Resolved Maintenance Requests
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.resolvedMaintenance)}
                        </p>
                    </article>

                    <article className="kpi-stat-card">
                        <div className="kpi-stat-card__top">
                            <span className="kpi-stat-card__label">
                                Resolved Asset Requests
                            </span>
                        </div>
                        <p className="kpi-stat-card__value">
                            {padTwo(metrics.resolvedAssetRequests)}
                        </p>
                    </article>
                </div>
            </section>

            {/* Bottom 3-Column Row */}
            <section
                className="staff-dash-bottom"
                aria-label="Detailed staff asset summaries"
            >
                {/* Assigned Assets by Category */}
                <article className="staff-dash-card staff-dash-category-card">
                    <h2 className="staff-dash-card__heading">
                        Assigned Assets by Category
                    </h2>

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
                </article>

                {/* Recently Assigned Assets */}
                <article className="staff-dash-card staff-dash-table-card">
                    <h2 className="staff-dash-card__heading">
                        Recently Assigned Assets
                    </h2>

                    <div className="staff-dash-mini-table-wrap">
                        <table className="staff-dash-mini-table">
                            <thead>
                                <tr>
                                    <th scope="col">Asset ID</th>
                                    <th scope="col">Asset Name</th>
                                    <th scope="col">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentAssets.map((asset) => (
                                    <tr
                                        key={asset.id}
                                        className="is-clickable-row"
                                        onClick={() =>
                                            openStaffAssetDetail(asset)
                                        }
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === 'Enter' ||
                                                e.key === ' '
                                            ) {
                                                e.preventDefault();
                                                openStaffAssetDetail(asset);
                                            }
                                        }}
                                    >
                                        <td className="is-muted">
                                            {asset.assetId}
                                        </td>
                                        <td className="is-primary">
                                            {asset.name}
                                        </td>
                                        <td>
                                            <AssetStatusBadge
                                                status={asset.status}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="staff-dash-card__footer">
                        <Button
                            variant="outline-pill"
                            onClick={() => navigate('/my-assets')}
                        >
                            View All Assigned Assets
                        </Button>
                    </div>
                </article>

                {/* Recent Maintenance Requests */}
                <article className="staff-dash-card staff-dash-table-card">
                    <h2 className="staff-dash-card__heading">
                        Recent Maintenance Requests
                    </h2>

                    <div className="staff-dash-mini-table-wrap">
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
                                        <td className="is-muted is-nowrap">
                                            {req.dateSubmitted}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="staff-dash-card__footer">
                        <Button
                            variant="outline-pill"
                            onClick={() => navigate('/maintenance-requests')}
                        >
                            View All Maintenance Requests
                        </Button>
                    </div>
                </article>
            </section>
        </div>
    );
}
