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
        <rect x="2" y="2" width="7" height="7" rx="1.8" fill="currentColor" />
        <rect x="11" y="2" width="7" height="7" rx="1.8" fill="currentColor" />
        <rect x="2" y="11" width="7" height="7" rx="1.8" fill="currentColor" opacity="0.45" />
        <rect x="11" y="11" width="7" height="7" rx="1.8" fill="currentColor" />
    </svg>
);

const ItAssetsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="16" height="8.5" rx="2" fill="currentColor" opacity="0.45" />
        <path d="M2 10.5H18V12.5C18 13.6 17.1 14.5 16 14.5H4C2.9 14.5 2 13.6 2 12.5V10.5Z" fill="currentColor" />
        <path d="M7.5 17H12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M10 14.5V17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
);

const AssignmentsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="4" y="3" width="12" height="15" rx="2" fill="currentColor" opacity="0.45" />
        <rect x="7" y="1.5" width="6" height="3" rx="1" fill="currentColor" />
        <line x1="7" y1="8.5" x2="13" y2="8.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="7" y1="12" x2="11.5" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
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
        <path d="M5.5 9.2L8.8 6.4L11.2 8L14.5 5.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12.6 5.2H14.5V7.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6.5 14.5V12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M10 14.5V10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M13.5 14.5V8.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
);

const SettingsIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
            d="M8.6 2.5H11.4L11.9 4.4C12.4 4.6 12.9 4.9 13.4 5.2L15.2 4.5L16.6 6.9L15.1 8.2C15.2 8.8 15.2 9.4 15.1 10L16.6 11.3L15.2 13.7L13.4 13C12.9 13.3 12.4 13.6 11.9 13.8L11.4 15.7H8.6L8.1 13.8C7.6 13.6 7.1 13.3 6.6 13L4.8 13.7L3.4 11.3L4.9 10C4.8 9.4 4.8 8.8 4.9 8.2L3.4 6.9L4.8 4.5L6.6 5.2C7.1 4.9 7.6 4.6 8.1 4.4L8.6 2.5Z"
            fill="currentColor"
            opacity="0.5"
            transform="translate(0 0.9)"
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
