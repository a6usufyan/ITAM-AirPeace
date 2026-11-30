import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Bell,
    Building2,
    LogOut,
    Menu,
    Shield,
    User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
    useStaffWorkspace,
    type WorkspaceRole,
} from '../../contexts/StaffWorkspaceContext';

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0 || !parts[0]) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface HeaderProps {
    onMobileMenuToggle: () => void;
}

export default function Header({ onMobileMenuToggle }: HeaderProps) {
    const { user, logout } = useAuth();
    const { activeRole, officerDepartment } = useStaffWorkspace();
    const navigate = useNavigate();
    const location = useLocation();

    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    const isOfficerView =
        activeRole === 'Department Officer' ||
        location.pathname.startsWith('/officer/');

    const isStaffView =
        !isOfficerView &&
        (activeRole === 'Staff' ||
            location.pathname.startsWith('/my-assets') ||
            location.pathname.startsWith('/maintenance-requests'));

    const displayRole: WorkspaceRole = isOfficerView
        ? 'Department Officer'
        : isStaffView
          ? 'Staff'
          : 'Admin';

    const displayName = user?.name || 'ITAM User';
    const displayInitials = getInitials(displayName);
    const displayEmail = user?.email || '';

    const avatarBgColor = isOfficerView
        ? '#0f766e'
        : isStaffView
          ? '#f58220'
          : '#0088cc';

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (
                notifRef.current &&
                !notifRef.current.contains(event.target as Node)
            ) {
                setNotificationsOpen(false);
            }
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target as Node)
            ) {
                setProfileOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setNotificationsOpen(false);
                setProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const handleLogout = async () => {
        setProfileOpen(false);
        await logout();
        navigate('/login');
    };

    return (
        <header className="app-header">
            <div className="app-header__left">
                <button
                    type="button"
                    className="app-header__mobile-trigger"
                    onClick={onMobileMenuToggle}
                    aria-label="Open navigation menu"
                >
                    <Menu size={20} />
                </button>

                {isOfficerView && (
                    <div
                        className="header-dept-pill"
                        aria-label={`Department scope: ${officerDepartment}`}
                    >
                        <Building2 size={14} strokeWidth={2} />
                        <span>{officerDepartment}</span>
                    </div>
                )}
            </div>

            <div className="app-header__right">
                {/* Notification Bell */}
                <div className="header-popover-wrap" ref={notifRef}>
                    <button
                        type="button"
                        className="header-bell-btn"
                        onClick={() => {
                            setNotificationsOpen((prev) => !prev);
                            setProfileOpen(false);
                        }}
                        aria-label="Notifications"
                        aria-expanded={notificationsOpen}
                    >
                        <Bell size={17} strokeWidth={1.9} />
                    </button>

                    {notificationsOpen && (
                        <div
                            className="header-popover header-popover--notifications"
                            role="dialog"
                            aria-label="Notifications"
                        >
                            <div className="header-popover__header">
                                <span>Notifications</span>
                                <span className="header-popover__tag">0 unread</span>
                            </div>
                            <div className="header-popover__empty">
                                <Bell size={22} strokeWidth={1.6} />
                                <p>No new notifications</p>
                                <span>
                                    System alerts and asset assignment updates will appear here.
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* User Profile Control */}
                <div className="header-popover-wrap" ref={profileRef}>
                    <button
                        type="button"
                        className="header-profile-pill"
                        onClick={() => {
                            setProfileOpen((prev) => !prev);
                            setNotificationsOpen(false);
                        }}
                        aria-haspopup="menu"
                        aria-expanded={profileOpen}
                    >
                        <span
                            className="header-profile-pill__avatar"
                            style={{ backgroundColor: avatarBgColor }}
                            aria-hidden="true"
                        >
                            {displayInitials}
                        </span>
                        <span className="header-profile-pill__name">{displayName}</span>
                    </button>

                    {profileOpen && (
                        <div className="header-popover header-popover--profile" role="menu">
                            <div className="profile-menu__summary">
                                <span
                                    className="profile-menu__avatar"
                                    style={{ backgroundColor: avatarBgColor }}
                                >
                                    {displayInitials}
                                </span>
                                <div className="profile-menu__meta">
                                    <strong>{displayName}</strong>
                                    <span>{displayEmail}</span>
                                </div>
                            </div>
                            <div className="profile-menu__role">
                                <Shield size={14} />
                                <span>Role: {displayRole}</span>
                            </div>
                            <div className="profile-menu__divider" />
                            {displayRole === 'Admin' && (
                                <button
                                    type="button"
                                    className="profile-menu__item"
                                    role="menuitem"
                                    onClick={() => {
                                        setProfileOpen(false);
                                        navigate('/settings');
                                    }}
                                >
                                    <UserIcon size={15} />
                                    <span>Account Settings</span>
                                </button>
                            )}
                            <button
                                type="button"
                                className="profile-menu__item profile-menu__item--danger"
                                role="menuitem"
                                onClick={handleLogout}
                            >
                                <LogOut size={15} />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
