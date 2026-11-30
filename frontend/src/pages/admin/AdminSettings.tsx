import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Info, Plus, Trash2, X } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import { useAuth } from '../../contexts/AuthContext';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';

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

type SettingsTab = 'categories' | 'logs' | 'account';
type LogModule =
    | 'All'
    | 'Assets'
    | 'Assignments'
    | 'Maintenance'
    | 'Organization'
    | 'Requests';

interface ActivityLogItem {
    id: number;
    timestamp: string;
    actor: string;
    initials: string;
    avatarColor: string;
    role: string;
    module: Exclude<LogModule, 'All'>;
    action: string;
    target: string;
}

const INITIAL_CATEGORIES = [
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

const INITIAL_ACTIVITY_LOGS: ActivityLogItem[] = [
    {
        id: 1,
        timestamp: 'Nov 30, 2026 • 10:42 AM',
        actor: 'Mubarak Lawan',
        initials: 'ML',
        avatarColor: '#f58220',
        role: 'Staff',
        module: 'Requests',
        action: 'Submitted Missing Asset Report',
        target: 'MAR00412 — Ipad Pro 12”',
    },
    {
        id: 2,
        timestamp: 'Nov 23, 2026 • 02:15 PM',
        actor: 'Stanley Ugwueze',
        initials: 'SU',
        avatarColor: '#0088CC',
        role: 'Admin',
        module: 'Requests',
        action: 'Reviewed Asset Request (Under Review)',
        target: 'AR05117 — HP ProOne G11',
    },
    {
        id: 3,
        timestamp: 'Nov 21, 2026 • 09:30 AM',
        actor: 'John Nwakamaye',
        initials: 'JN',
        avatarColor: '#2563eb',
        role: 'Department Officer',
        module: 'Maintenance',
        action: 'Cleared Maintenance Request',
        target: 'MR09800 — HP Flex 15',
    },
    {
        id: 4,
        timestamp: 'Oct 13, 2026 • 04:08 PM',
        actor: 'Stanley Ugwueze',
        initials: 'SU',
        avatarColor: '#0088CC',
        role: 'Admin',
        module: 'Assignments',
        action: 'Created Asset Assignment',
        target: 'AS072231 — HP ProBook G10 → Kimberly Bernard',
    },
    {
        id: 5,
        timestamp: 'Oct 12, 2026 • 11:20 AM',
        actor: 'Stanley Ugwueze',
        initials: 'SU',
        avatarColor: '#0088CC',
        role: 'Admin',
        module: 'Assets',
        action: 'Updated Asset Condition to Damaged',
        target: 'SVR4679P — APC Smart-UPS 1500',
    },
    {
        id: 6,
        timestamp: 'Oct 10, 2026 • 08:55 AM',
        actor: 'Stanley Ugwueze',
        initials: 'SU',
        avatarColor: '#0088CC',
        role: 'Admin',
        module: 'Organization',
        action: 'Registered Employee Account',
        target: 'APL-MCC-0322 — Mubarak Lawan (MCC Dept.)',
    },
];

export default function AdminSettings() {
    const { user } = useAuth();
    const { adminAssets } = useStaffWorkspace();

    const [activeTab, setActiveTab] = useState<SettingsTab>('categories');
    const [categories, setCategories] = useState<string[]>(INITIAL_CATEGORIES);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [addingCategory, setAddingCategory] = useState(false);

    const [logSearch, setLogSearch] = useState('');
    const [logModule, setLogModule] = useState<LogModule>('All');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState<string | null>(null);

    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    const categoryCounts = useMemo(() => {
        const map = new Map<string, number>();
        adminAssets.forEach((a) => {
            map.set(a.category, (map.get(a.category) || 0) + 1);
        });
        return map;
    }, [adminAssets]);

    const filteredLogs = useMemo(() => {
        const q = logSearch.trim().toLowerCase();
        return INITIAL_ACTIVITY_LOGS.filter((log) => {
            if (logModule !== 'All' && log.module !== logModule) return false;
            if (!q) return true;
            return [log.actor, log.role, log.module, log.action, log.target]
                .join(' ')
                .toLowerCase()
                .includes(q);
        });
    }, [logSearch, logModule]);

    const handleAddCategory = (event: FormEvent) => {
        event.preventDefault();
        const trimmed = newCategoryName.trim();
        if (!trimmed) return;
        if (
            categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())
        ) {
            setNoticeMessage(`Category "${trimmed}" already exists.`);
            return;
        }
        setCategories((prev) => [...prev, trimmed].sort());
        setNewCategoryName('');
        setAddingCategory(false);
        setNoticeMessage(`Added asset category "${trimmed}".`);
    };

    const handleRemoveCategory = (cat: string) => {
        setCategories((prev) => prev.filter((c) => c !== cat));
        setNoticeMessage(`Removed asset category "${cat}".`);
    };

    const handleExportLogs = () => {
        const header = 'Timestamp,Actor,Role,Module,Action,Target';
        const rows = filteredLogs.map((l) =>
            [
                `"${l.timestamp}"`,
                `"${l.actor}"`,
                `"${l.role}"`,
                l.module,
                `"${l.action}"`,
                `"${l.target.replace(/"/g, '""')}"`,
            ].join(','),
        );
        const blob = new Blob([[header, ...rows].join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'itam-activity-logs.csv';
        link.click();
        URL.revokeObjectURL(url);
        setNoticeMessage(`Exported ${filteredLogs.length} activity log entries.`);
    };

    const handleUpdatePassword = (event: FormEvent) => {
        event.preventDefault();
        setPasswordError(null);
        if (newPassword.length < 8) {
            setPasswordError('New password must be at least 8 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirmation do not match.');
            return;
        }
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setNoticeMessage('Account password updated.');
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
                <h1 className="assets-page-header__title">Settings</h1>

                <div className="assets-page-header__actions">
                    {activeTab === 'categories' && (
                        <Button
                            variant="outline-pill"
                            icon={<Plus size={16} strokeWidth={2} />}
                            onClick={() => setAddingCategory((prev) => !prev)}
                        >
                            Add Category
                        </Button>
                    )}
                    {activeTab === 'logs' && (
                        <Button
                            variant="outline-pill"
                            icon={<ExportIcon />}
                            onClick={handleExportLogs}
                        >
                            Export Logs
                        </Button>
                    )}
                </div>
            </div>

            {/* Main Settings Card */}
            <section className="assets-main-card" aria-label="System Settings">
                <div
                    className="page-tabs-bar"
                    role="tablist"
                    aria-label="Settings sections"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'categories'}
                        className={`page-tab-btn ${
                            activeTab === 'categories' ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveTab('categories')}
                    >
                        Asset Categories
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'logs'}
                        className={`page-tab-btn ${
                            activeTab === 'logs' ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveTab('logs')}
                    >
                        Activity Logs
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'account'}
                        className={`page-tab-btn ${
                            activeTab === 'account' ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveTab('account')}
                    >
                        Account Settings
                    </button>
                </div>

                {/* Tab 1: Asset Categories */}
                {activeTab === 'categories' && (
                    <div className="assets-main-card__body">
                        {addingCategory && (
                            <form
                                className="settings-inline-add"
                                onSubmit={handleAddCategory}
                            >
                                <input
                                    type="text"
                                    className="fault-field__control"
                                    placeholder="New category name (e.g. Docking Station)"
                                    value={newCategoryName}
                                    onChange={(e) =>
                                        setNewCategoryName(e.target.value)
                                    }
                                    required
                                />
                                <Button
                                    type="button"
                                    variant="outline-pill"
                                    onClick={() => {
                                        setAddingCategory(false);
                                        setNewCategoryName('');
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={!newCategoryName.trim()}
                                >
                                    Save Category
                                </Button>
                            </form>
                        )}

                        <div className="asset-table-wrapper" tabIndex={0}>
                            <table className="asset-table">
                                <thead>
                                    <tr>
                                        <th scope="col" className="col-index">#</th>
                                        <th scope="col">Category Name</th>
                                        <th scope="col">Assets in Category</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map((cat, idx) => {
                                        const count =
                                            categoryCounts.get(cat) || 0;
                                        return (
                                            <tr key={cat}>
                                                <td className="col-index">
                                                    {idx + 1}
                                                </td>
                                                <td>
                                                    <span className="cell-asset-name">
                                                        {cat}
                                                    </span>
                                                </td>
                                                <td>{count}</td>
                                                <td>
                                                    <Badge tone="green">
                                                        Active
                                                    </Badge>
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="settings-remove-btn"
                                                        disabled={count > 0}
                                                        title={
                                                            count > 0
                                                                ? 'Cannot remove a category with assigned assets'
                                                                : `Remove ${cat}`
                                                        }
                                                        onClick={() =>
                                                            handleRemoveCategory(
                                                                cat,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 size={14} />
                                                        <span>Remove</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Tab 2: Activity Logs */}
                {activeTab === 'logs' && (
                    <>
                        <div className="asset-toolbar-section">
                            <div className="asset-toolbar">
                                <div className="asset-toolbar__search">
                                    <SearchInput
                                        value={logSearch}
                                        onChange={setLogSearch}
                                        placeholder="Search Activity Logs..."
                                        ariaLabel="Search activity logs"
                                    />
                                </div>

                                <div
                                    className="admin-requests-filter-chips settings-log-chips"
                                    role="tablist"
                                    aria-label="Filter logs by module"
                                >
                                    {(
                                        [
                                            'All',
                                            'Assets',
                                            'Assignments',
                                            'Maintenance',
                                            'Organization',
                                            'Requests',
                                        ] as LogModule[]
                                    ).map((mod) => (
                                        <button
                                            key={mod}
                                            type="button"
                                            role="tab"
                                            aria-selected={logModule === mod}
                                            className={`admin-requests-filter-chip ${
                                                logModule === mod
                                                    ? 'is-active'
                                                    : ''
                                            }`}
                                            onClick={() => setLogModule(mod)}
                                        >
                                            {mod}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="assets-main-card__body">
                            {filteredLogs.length === 0 ? (
                                <div className="assets-empty-state">
                                    <p>
                                        No activity logs match your current
                                        filter.
                                    </p>
                                </div>
                            ) : (
                                <div
                                    className="asset-table-wrapper"
                                    tabIndex={0}
                                >
                                    <table className="asset-table">
                                        <thead>
                                            <tr>
                                                <th scope="col" className="col-index">
                                                    #
                                                </th>
                                                <th scope="col">Timestamp</th>
                                                <th scope="col">Actor</th>
                                                <th scope="col">Module</th>
                                                <th scope="col">Action</th>
                                                <th scope="col">
                                                    Target / Reference
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredLogs.map((log, idx) => (
                                                <tr key={log.id}>
                                                    <td className="col-index">
                                                        {idx + 1}
                                                    </td>
                                                    <td>{log.timestamp}</td>
                                                    <td>
                                                        <div className="assigned-cell">
                                                            <Avatar
                                                                type="employee"
                                                                name={log.actor}
                                                                initials={
                                                                    log.initials
                                                                }
                                                                color={
                                                                    log.avatarColor
                                                                }
                                                                size="sm"
                                                            />
                                                            <span className="assigned-cell__name">
                                                                {log.actor}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <Badge tone="category">
                                                            {log.module}
                                                        </Badge>
                                                    </td>
                                                    <td>{log.action}</td>
                                                    <td>
                                                        <span className="cell-asset-name">
                                                            {log.target}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Tab 3: Account Settings */}
                {activeTab === 'account' && (
                    <div className="settings-account-panel">
                        <div className="settings-account-section">
                            <h2 className="staff-dash-card__heading">
                                Profile Information
                            </h2>
                            <div className="drawer-two-col-grid">
                                <div className="fault-field has-value">
                                    <span className="fault-field__floating-label">
                                        Full Name
                                    </span>
                                    <input
                                        type="text"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={user?.name || 'Stanley Ugwueze'}
                                    />
                                </div>

                                <div className="fault-field has-value">
                                    <span className="fault-field__floating-label">
                                        Work Email
                                    </span>
                                    <input
                                        type="email"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={
                                            user?.email ||
                                            'admin@flyairpeace.com'
                                        }
                                    />
                                </div>

                                <div className="fault-field has-value">
                                    <span className="fault-field__floating-label">
                                        Role
                                    </span>
                                    <input
                                        type="text"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={user?.role || 'Admin'}
                                    />
                                </div>

                                <div className="fault-field has-value">
                                    <span className="fault-field__floating-label">
                                        Department
                                    </span>
                                    <input
                                        type="text"
                                        readOnly
                                        className="fault-field__control fault-field__readonly"
                                        value={user?.department || 'IT Dept.'}
                                    />
                                </div>
                            </div>
                        </div>

                        <form
                            className="settings-account-section"
                            onSubmit={handleUpdatePassword}
                        >
                            <h2 className="staff-dash-card__heading">
                                Change Password
                            </h2>

                            {passwordError && (
                                <p
                                    className="settings-password-error"
                                    role="alert"
                                >
                                    {passwordError}
                                </p>
                            )}

                            <div className="settings-password-fields">
                                <div
                                    className={`fault-field ${
                                        currentPassword ? 'has-value' : ''
                                    }`}
                                >
                                    {currentPassword && (
                                        <label
                                            htmlFor="curr-pwd"
                                            className="fault-field__floating-label"
                                        >
                                            Current Password
                                        </label>
                                    )}
                                    <input
                                        id="curr-pwd"
                                        type="password"
                                        className="fault-field__control"
                                        placeholder="Current Password"
                                        value={currentPassword}
                                        onChange={(e) =>
                                            setCurrentPassword(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="drawer-two-col-grid">
                                    <div
                                        className={`fault-field ${
                                            newPassword ? 'has-value' : ''
                                        }`}
                                    >
                                        {newPassword && (
                                            <label
                                                htmlFor="new-pwd"
                                                className="fault-field__floating-label"
                                            >
                                                New Password
                                            </label>
                                        )}
                                        <input
                                            id="new-pwd"
                                            type="password"
                                            className="fault-field__control"
                                            placeholder="New Password"
                                            value={newPassword}
                                            onChange={(e) =>
                                                setNewPassword(e.target.value)
                                            }
                                            required
                                        />
                                    </div>

                                    <div
                                        className={`fault-field ${
                                            confirmPassword ? 'has-value' : ''
                                        }`}
                                    >
                                        {confirmPassword && (
                                            <label
                                                htmlFor="confirm-pwd"
                                                className="fault-field__floating-label"
                                            >
                                                Confirm New Password
                                            </label>
                                        )}
                                        <input
                                            id="confirm-pwd"
                                            type="password"
                                            className="fault-field__control"
                                            placeholder="Confirm New Password"
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="settings-account-actions">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={
                                        !currentPassword ||
                                        !newPassword ||
                                        !confirmPassword
                                    }
                                >
                                    Update Password
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
            </section>
        </div>
    );
}
