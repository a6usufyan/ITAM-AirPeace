import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Bell,
    LogOut,
    Menu,
    Repeat,
    Shield,
    User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';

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
    const { activeRole, setRoleOverride } = useStaffWorkspace();
    const navigate = useNavigate();
    const location = useLocation();

    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    const isStaffView =
        activeRole === 'Staff' ||
        location.pathname.startsWith('/my-assets') ||
        location.pathname.startsWith('/maintenance-requests');

    // Use the logged-in user's real name; if previewing Staff UI from an Admin account, show the Staff persona or current user
    const displayName =
        isStaffView && user?.role !== 'Staff'
            ? 'Mubarak Lawan'
            : user?.name || (isStaffView ? 'Mubarak Lawan' : 'Stanley Ugwueze');

    const displayInitials = getInitials(displayName);
    const displayRole = isStaffView ? 'Staff' : activeRole;
    const displayEmail =
        isStaffView && user?.role !== 'Staff'
            ? 'mubarak.lawan@flyairpeace.com'
            : user?.email || 'admin@flyairpeace.com';

    const avatarBgColor = isStaffView ? '#f58220' : '#0088cc';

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

    const handleSwitchWorkspace = (targetRole: 'Admin' | 'Staff') => {
        setProfileOpen(false);
        setRoleOverride(targetRole);
        if (targetRole === 'Staff') {
            navigate('/my-assets');
        } else {
            navigate('/assets');
        }
    };

    const handleLogout = async () => {
        setProfileOpen(false);
        setRoleOverride(null);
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
                            <button
                                type="button"
                                className="profile-menu__item"
                                role="menuitem"
                                onClick={() =>
                                    handleSwitchWorkspace(
                                        isStaffView ? 'Admin' : 'Staff',
                                    )
                                }
                            >
                                <Repeat size={15} />
                                <span>
                                    {isStaffView
                                        ? 'Switch to Admin View'
                                        : 'Switch to Staff View'}
                                </span>
                            </button>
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
