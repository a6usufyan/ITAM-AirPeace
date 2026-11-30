import { useLocation } from 'react-router-dom';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import SidebarItem, { type SidebarNavItem } from './SidebarItem';

export function ItamLogoMark() {
    return (
        <img
            src="/ITAM_Logo.svg"
            alt="Air Peace ITAM Logo"
            className="itam-logo-svg"
        />
    );
}

/* Custom filled SVG icons matching the Figma sidebar reference 1:1 */
const DashboardIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="7" height="7" rx="1.5" fill="currentColor" />
        <circle cx="14.5" cy="5.5" r="3.5" fill="currentColor" opacity="0.45" />
        <rect x="2" y="11" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.45" />
        <rect x="11" y="11" width="7" height="7" rx="1.5" fill="currentColor" />
    </svg>
);

const ItAssetsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="16" height="11" rx="2" fill="currentColor" />
        <path d="M7.5 16.5H12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M10 14V16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
);

const AssignmentsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="4" y="3" width="12" height="15" rx="2" fill="currentColor" opacity="0.55" />
        <rect x="7" y="1.5" width="6" height="3" rx="1" fill="currentColor" />
        <line x1="7" y1="8.5" x2="13" y2="8.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="7" y1="12" x2="11.5" y2="12" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const StaffMaintenanceRequestsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="4" y="3" width="12" height="15" rx="2.5" fill="currentColor" opacity="0.55" />
        <rect x="7" y="1.5" width="6" height="3" rx="1" fill="currentColor" />
        <path
            d="M7.5 10.5L9.2 12.2L12.8 8.6"
            stroke="#ffffff"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const MaintenanceIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
            d="M10 2L17 6V14L10 18L3 14V6L10 2Z"
            fill="currentColor"
            opacity="0.55"
        />
        <circle cx="10" cy="10" r="2.6" fill="currentColor" />
    </svg>
);

const OrganizationIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="7.5" cy="6.5" r="3" fill="currentColor" />
        <path
            d="M2.5 16C2.5 13.5 4.7 11.5 7.5 11.5C10.3 11.5 12.5 13.5 12.5 16"
            fill="currentColor"
        />
        <circle cx="13.8" cy="7.5" r="2.3" fill="currentColor" opacity="0.45" />
        <path
            d="M11.5 16C11.8 14 13.3 12.5 15.5 12.5C17 12.5 18.2 13.5 18.5 15.5"
            fill="currentColor"
            opacity="0.45"
        />
    </svg>
);

const ReportsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="15" height="15" rx="3" fill="currentColor" opacity="0.45" />
        <path d="M6.5 14V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M10 14V8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M13.5 14V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const SettingsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
            d="M10 3.2L11.4 4.3L13.2 3.9L13.9 5.5L15.6 6.1L15.3 7.9L16.5 9.3L15.5 10.9L16 12.6L14.4 13.5L13.9 15.3L12.1 15.1L10.8 16.4L9.2 15.5L7.5 16.1L6.6 14.5L4.8 14.1L5 12.3L3.7 11L4.6 9.4L4 7.7L5.6 6.8L6 5L7.8 5.2L9.1 3.9L10 3.2Z"
            fill="currentColor"
            opacity="0.55"
        />
        <circle cx="10" cy="10" r="2.6" fill="currentColor" />
    </svg>
);

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: <DashboardIcon />,
    },
    {
        id: 'assets',
        label: 'IT Assets',
        path: '/assets',
        icon: <ItAssetsIcon />,
    },
    {
        id: 'assignments',
        label: 'Assignments',
        path: '/assignments',
        icon: <AssignmentsIcon />,
    },
    {
        id: 'maintenance',
        label: 'Maintenance',
        path: '/maintenance',
        icon: <MaintenanceIcon />,
    },
    {
        id: 'organization',
        label: 'Organization',
        path: '/organization',
        icon: <OrganizationIcon />,
    },
    {
        id: 'reports',
        label: 'Reports & Analytics',
        path: '/reports',
        icon: <ReportsIcon />,
    },
    {
        id: 'settings',
        label: 'Settings',
        path: '/settings',
        icon: <SettingsIcon />,
    },
];

const OFFICER_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: 'officer-dashboard',
        label: 'Dashboard',
        path: '/officer/dashboard',
        icon: <DashboardIcon />,
    },
    {
        id: 'officer-assets',
        label: 'Departmental Assets',
        path: '/officer/assets',
        icon: <ItAssetsIcon />,
    },
    {
        id: 'officer-assignments',
        label: 'Assignments',
        path: '/officer/assignments',
        icon: <AssignmentsIcon />,
    },
    {
        id: 'officer-maintenance',
        label: 'Maintenance',
        path: '/officer/maintenance',
        icon: <MaintenanceIcon />,
    },
    {
        id: 'officer-reports',
        label: 'Reports',
        path: '/officer/reports',
        icon: <ReportsIcon />,
    },
];

const STAFF_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: <DashboardIcon />,
    },
    {
        id: 'my-assets',
        label: 'My Assets',
        path: '/my-assets',
        icon: <ItAssetsIcon />,
    },
    {
        id: 'maintenance-requests',
        label: 'Maintenance Requests',
        path: '/maintenance-requests',
        icon: <StaffMaintenanceRequestsIcon />,
    },
];

interface SidebarProps {
    expanded: boolean;
    onExpandedChange: (expanded: boolean) => void;
    mobileOpen: boolean;
    onMobileClose: () => void;
}

export default function Sidebar({
    expanded,
    onExpandedChange,
    mobileOpen,
    onMobileClose,
}: SidebarProps) {
    const { activeRole } = useStaffWorkspace();
    const location = useLocation();

    const isOfficerView =
        activeRole === 'Department Officer' ||
        location.pathname.startsWith('/officer/');

    const isStaffView =
        !isOfficerView &&
        (activeRole === 'Staff' ||
            location.pathname.startsWith('/my-assets') ||
            location.pathname.startsWith('/maintenance-requests'));

    const navItems = isOfficerView
        ? OFFICER_NAV_ITEMS
        : isStaffView
          ? STAFF_NAV_ITEMS
          : ADMIN_NAV_ITEMS;

    return (
        <>
            {mobileOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={onMobileClose}
                    aria-hidden="true"
                />
            )}

            <aside
                className={`app-sidebar ${expanded ? 'is-expanded' : 'is-collapsed'} ${
                    mobileOpen ? 'is-mobile-open' : ''
                }`}
                onMouseEnter={() => onExpandedChange(true)}
                onMouseLeave={() => onExpandedChange(false)}
                aria-label="Primary navigation"
            >
                <div className="app-sidebar__brand">
                    <button
                        type="button"
                        className="app-sidebar__brand-btn"
                        onClick={() => onExpandedChange(!expanded)}
                        aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
                        title={expanded ? 'Collapse navigation' : 'Expand navigation'}
                    >
                        <ItamLogoMark />
                        <span className="app-sidebar__wordmark">
                            <span className="app-sidebar__wordmark-blue">IT</span>
                            <span className="app-sidebar__wordmark-red">AM</span>
                        </span>
                    </button>
                </div>

                <nav className="app-sidebar__nav">
                    {navItems.map((item) => (
                        <SidebarItem
                            key={item.id}
                            item={item}
                            expanded={expanded || mobileOpen}
                            onNavigate={onMobileClose}
                        />
                    ))}
                </nav>
            </aside>
        </>
    );
}
