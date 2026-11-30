import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
    ChevronDown,
    ChevronLeft,
    Info,
    Plus,
    RotateCcw,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import AssetPagination from '../../components/assets/AssetPagination';
import Avatar from '../../components/ui/Avatar';
import Badge, { type BadgeTone } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DrawerSuccessState from '../../components/ui/DrawerSuccessState';
import KpiStatGrid, { type KpiStatItem } from '../../components/ui/KpiStatGrid';
import SearchInput from '../../components/ui/SearchInput';
import {
    useStaffWorkspace,
    type WorkspaceRole,
} from '../../contexts/StaffWorkspaceContext';
import {
    itamApi,
    mapApiDepartmentToOrgDept,
    mapApiUserToOrgEmployee,
} from '../../lib/itamApi';
import type {
    AccountStatus,
    OrganizationDepartment,
    OrganizationEmployee,
} from '../../data/mockOrganization';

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

type OrgTab = 'employees' | 'departments';

const ROLE_TONE: Record<WorkspaceRole, BadgeTone> = {
    Admin: 'blue',
    'Department Officer': 'orange',
    Staff: 'grey',
};

const PAGE_SIZE = 10;

export default function AdminOrganization() {
    const {
        employees: apiEmployees,
        departments: apiDepartments,
        roles: apiRoles,
        assignments,
        refreshWorkspace,
    } = useStaffWorkspace();

    const [activeTab, setActiveTab] = useState<OrgTab>('employees');

    const employees: OrganizationEmployee[] = useMemo(() => {
        const activeCountByName = new Map<string, number>();
        for (const rec of assignments) {
            if (rec.status === 'Active' && rec.assignedTo.type === 'employee') {
                const key = rec.assignedTo.name.toLowerCase();
                activeCountByName.set(key, (activeCountByName.get(key) || 0) + 1);
            }
        }
        return apiEmployees.map((u) =>
            mapApiUserToOrgEmployee(u, activeCountByName.get(u.name.toLowerCase()) || 0),
        );
    }, [apiEmployees, assignments]);

    const departments: OrganizationDepartment[] = useMemo(() => {
        return apiDepartments.map((d) => {
            const officer = apiEmployees.find(
                (u) =>
                    u.role?.name === 'Department Officer' &&
                    u.department?.id === d.id,
            );
            return mapApiDepartmentToOrgDept(d, officer?.name || 'Unassigned');
        });
    }, [apiDepartments, apiEmployees]);

    const [searchQuery, setSearchQuery] = useState('');
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [roleFilter, setRoleFilter] = useState<WorkspaceRole | 'All'>('All');
    const [deptFilter, setDeptFilter] = useState<string>('All');
    const [statusFilter, setStatusFilter] = useState<AccountStatus | 'All'>(
        'All',
    );
    const [currentPage, setCurrentPage] = useState(1);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    // Employee drawer state
    const empDialogRef = useRef<HTMLDialogElement>(null);
    const [empDrawerOpen, setEmpDrawerOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] =
        useState<OrganizationEmployee | null>(null);
    const [empName, setEmpName] = useState('');
    const [empId, setEmpId] = useState('');
    const [empEmail, setEmpEmail] = useState('');
    const [empRole, setEmpRole] = useState<WorkspaceRole>('Staff');
    const [empDept, setEmpDept] = useState('');
    const [empLocation, setEmpLocation] = useState('');
    const [empStatus, setEmpStatus] = useState<AccountStatus>('Active');
    const [empSavedId, setEmpSavedId] = useState<string | null>(null);

    // Department drawer state
    const deptDialogRef = useRef<HTMLDialogElement>(null);
    const [deptDrawerOpen, setDeptDrawerOpen] = useState(false);
    const [editingDept, setEditingDept] =
        useState<OrganizationDepartment | null>(null);
    const [deptName, setDeptName] = useState('');
    const [deptOfficer, setDeptOfficer] = useState('');
    const [deptLocation, setDeptLocation] = useState('');
    const [deptSavedName, setDeptSavedName] = useState<string | null>(null);

    useEffect(() => {
        if (!noticeMessage) return;
        const timer = window.setTimeout(() => setNoticeMessage(null), 4000);
        return () => window.clearTimeout(timer);
    }, [noticeMessage]);

    useEffect(() => {
        const dialog = empDialogRef.current;
        if (!dialog) return;
        if (empDrawerOpen && !dialog.open) dialog.showModal();
        else if (!empDrawerOpen && dialog.open) dialog.close();
    }, [empDrawerOpen]);

    useEffect(() => {
        const dialog = deptDialogRef.current;
        if (!dialog) return;
        if (deptDrawerOpen && !dialog.open) dialog.showModal();
        else if (!deptDrawerOpen && dialog.open) dialog.close();
    }, [deptDrawerOpen]);

    const kpiItems: KpiStatItem[] = useMemo(() => {
        const totalEmp = employees.length;
        const activeEmp = employees.filter((e) => e.status === 'Active').length;
        const totalDepts = departments.length;
        const officers = employees.filter(
            (e) => e.role === 'Department Officer',
        ).length;
        return [
            { id: 'org-emp', label: 'Total Employees', value: String(totalEmp) },
            { id: 'org-active', label: 'Active Accounts', value: String(activeEmp) },
            { id: 'org-depts', label: 'Departments', value: String(totalDepts) },
            {
                id: 'org-officers',
                label: 'Department Officers',
                value: officers < 10 ? `0${officers}` : String(officers),
            },
        ];
    }, [employees, departments]);

    const departmentNames = useMemo(
        () => ['All', ...departments.map((d) => d.name).sort()],
        [departments],
    );

    const activeFilterCount = [
        roleFilter !== 'All',
        deptFilter !== 'All',
        statusFilter !== 'All',
    ].filter(Boolean).length;

    const filteredEmployees = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return employees.filter((e) => {
            if (roleFilter !== 'All' && e.role !== roleFilter) return false;
            if (deptFilter !== 'All' && e.department !== deptFilter)
                return false;
            if (statusFilter !== 'All' && e.status !== statusFilter)
                return false;
            if (!q) return true;
            return [
                e.employeeId,
                e.name,
                e.email,
                e.role,
                e.department,
                e.location,
                e.status,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q);
        });
    }, [employees, searchQuery, roleFilter, deptFilter, statusFilter]);

    const filteredDepartments = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return departments;
        return departments.filter((d) =>
            [d.name, d.officerName, d.location, d.status]
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [departments, searchQuery]);

    const activeListLength =
        activeTab === 'employees'
            ? filteredEmployees.length
            : filteredDepartments.length;
    const totalPages = Math.max(1, Math.ceil(activeListLength / PAGE_SIZE));

    const paginatedEmployees = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredEmployees.slice(start, start + PAGE_SIZE);
    }, [filteredEmployees, currentPage]);

    const paginatedDepartments = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredDepartments.slice(start, start + PAGE_SIZE);
    }, [filteredDepartments, currentPage]);

    const paginationSummary = useMemo(() => {
        const label = activeTab === 'employees' ? 'Employees' : 'Departments';
        if (activeListLength === 0) return `Showing 0 of 0 ${label}`;
        const start = (currentPage - 1) * PAGE_SIZE + 1;
        const end = Math.min(currentPage * PAGE_SIZE, activeListLength);
        return `Showing ${start}-${end} of ${activeListLength} ${label}`;
    }, [activeTab, activeListLength, currentPage]);

    const openAddEmployee = () => {
        setEditingEmployee(null);
        setEmpName('');
        setEmpId('');
        setEmpEmail('');
        setEmpRole('Staff');
        setEmpDept(departments[0]?.name || 'IT Dept.');
        setEmpLocation('');
        setEmpStatus('Active');
        setEmpSavedId(null);
        setEmpDrawerOpen(true);
    };

    const openEditEmployee = (emp: OrganizationEmployee) => {
        setEditingEmployee(emp);
        setEmpName(emp.name);
        setEmpId(emp.employeeId);
        setEmpEmail(emp.email);
        setEmpRole(emp.role);
        setEmpDept(emp.department);
        setEmpLocation(emp.location);
        setEmpStatus(emp.status);
        setEmpSavedId(null);
        setEmpDrawerOpen(true);
    };

    const handleSaveEmployee = async (event: FormEvent) => {
        event.preventDefault();
        if (!empName.trim() || !empId.trim() || !empEmail.trim()) return;

        const roleMatch = apiRoles.find((r) => r.name === empRole);
        const deptMatch = apiDepartments.find(
            (d) => d.name.toLowerCase() === empDept.trim().toLowerCase(),
        );

        try {
            if (editingEmployee) {
                await itamApi.updateUser(editingEmployee.id, {
                    name: empName.trim(),
                    email: empEmail.trim(),
                    employee_number: empId.trim(),
                    role_id: roleMatch?.id,
                    department_id: deptMatch?.id ?? null,
                    is_active: empStatus === 'Active',
                });
                await refreshWorkspace();
                setEmpDrawerOpen(false);
                setNoticeMessage(`Updated employee account for ${empName.trim()}.`);
            } else {
                const created = await itamApi.createUser({
                    name: empName.trim(),
                    email: empEmail.trim(),
                    password: 'password123',
                    employee_number: empId.trim(),
                    role_id: roleMatch?.id ?? apiRoles[0]?.id ?? 3,
                    department_id: deptMatch?.id ?? null,
                    is_active: empStatus === 'Active',
                });
                await refreshWorkspace();
                setEmpSavedId(created.employee_number || empId.trim());
            }
        } catch (err) {
            console.error('Failed to save employee:', err);
            setNoticeMessage(
                'Could not save employee account. Ensure email and employee ID are unique.',
            );
        }
    };

    const openAddDepartment = () => {
        setEditingDept(null);
        setDeptName('');
        setDeptOfficer(employees[0]?.name || '');
        setDeptLocation('');
        setDeptSavedName(null);
        setDeptDrawerOpen(true);
    };

    const openEditDepartment = (dept: OrganizationDepartment) => {
        setEditingDept(dept);
        setDeptName(dept.name);
        setDeptOfficer(dept.officerName);
        setDeptLocation(dept.location);
        setDeptSavedName(null);
        setDeptDrawerOpen(true);
    };

    const handleSaveDepartment = async (event: FormEvent) => {
        event.preventDefault();
        if (!deptName.trim() || !deptLocation.trim()) return;

        const derivedCode = deptName
            .trim()
            .replace(/[^A-Za-z0-9]+/g, '')
            .slice(0, 6)
            .toUpperCase();

        try {
            if (editingDept) {
                await itamApi.updateDepartment(editingDept.id, {
                    name: deptName.trim(),
                    description: deptLocation.trim(),
                });
                await refreshWorkspace();
                setDeptDrawerOpen(false);
                setNoticeMessage(`Updated department ${deptName.trim()}.`);
            } else {
                const created = await itamApi.createDepartment({
                    name: deptName.trim(),
                    code: derivedCode || `DEPT${Date.now().toString().slice(-3)}`,
                    description: deptLocation.trim(),
                });
                await refreshWorkspace();
                setDeptSavedName(created.name);
            }
        } catch (err) {
            console.error('Failed to save department:', err);
            setNoticeMessage(
                'Could not save department. Ensure the department name is unique.',
            );
        }
    };

    const handleExportCsv = () => {
        if (activeTab === 'employees') {
            const header =
                'Employee ID,Full Name,Email,Role,Department,Location,Assigned Assets,Status';
            const rows = filteredEmployees.map((e) =>
                [
                    e.employeeId,
                    `"${e.name}"`,
                    e.email,
                    e.role,
                    `"${e.department}"`,
                    `"${e.location}"`,
                    e.assignedAssetsCount,
                    e.status,
                ].join(','),
            );
            const blob = new Blob([[header, ...rows].join('\n')], {
                type: 'text/csv;charset=utf-8;',
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'itam-employees-export.csv';
            link.click();
            URL.revokeObjectURL(url);
            setNoticeMessage(
                `Exported ${filteredEmployees.length} employees to CSV.`,
            );
        } else {
            const header =
                'Department,Department Officer,Location,Employees,Assigned Assets,Status';
            const rows = filteredDepartments.map((d) =>
                [
                    `"${d.name}"`,
                    `"${d.officerName}"`,
                    `"${d.location}"`,
                    d.employeesCount,
                    d.assignedAssetsCount,
                    d.status,
                ].join(','),
            );
            const blob = new Blob([[header, ...rows].join('\n')], {
                type: 'text/csv;charset=utf-8;',
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'itam-departments-export.csv';
            link.click();
            URL.revokeObjectURL(url);
            setNoticeMessage(
                `Exported ${filteredDepartments.length} departments to CSV.`,
            );
        }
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
                <h1 className="assets-page-header__title">Organization</h1>

                <div className="assets-page-header__actions">
                    <Button
                        variant="outline-pill"
                        icon={<Plus size={16} strokeWidth={2} />}
                        onClick={
                            activeTab === 'employees'
                                ? openAddEmployee
                                : openAddDepartment
                        }
                    >
                        {activeTab === 'employees'
                            ? 'Add Employee'
                            : 'Add Department'}
                    </Button>
                    <Button
                        variant="outline-pill"
                        icon={<ExportIcon />}
                        onClick={handleExportCsv}
                    >
                        Export
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <KpiStatGrid
                items={kpiItems}
                ariaLabel="Organization summary metrics"
            />

            {/* Main Card */}
            <section className="assets-main-card" aria-label="Organization records">
                {/* Tabs */}
                <div className="page-tabs-bar" role="tablist" aria-label="Organization sections">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'employees'}
                        className={`page-tab-btn ${
                            activeTab === 'employees' ? 'is-active' : ''
                        }`}
                        onClick={() => {
                            setActiveTab('employees');
                            setSearchQuery('');
                            setCurrentPage(1);
                        }}
                    >
                        Employees
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'departments'}
                        className={`page-tab-btn ${
                            activeTab === 'departments' ? 'is-active' : ''
                        }`}
                        onClick={() => {
                            setActiveTab('departments');
                            setSearchQuery('');
                            setFiltersOpen(false);
                            setCurrentPage(1);
                        }}
                    >
                        Departments
                    </button>
                </div>

                <div className="asset-toolbar-section">
                    <div className="asset-toolbar">
                        <div className="asset-toolbar__search">
                            <SearchInput
                                value={searchQuery}
                                onChange={(val) => {
                                    setSearchQuery(val);
                                    setCurrentPage(1);
                                }}
                                placeholder={
                                    activeTab === 'employees'
                                        ? 'Search Employees...'
                                        : 'Search Departments...'
                                }
                                ariaLabel={
                                    activeTab === 'employees'
                                        ? 'Search employees'
                                        : 'Search departments'
                                }
                            />
                        </div>

                        {activeTab === 'employees' && (
                            <div className="asset-toolbar__controls">
                                <Button
                                    variant="outline-pill"
                                    className={`asset-filters-btn ${
                                        filtersOpen || activeFilterCount > 0
                                            ? 'is-active'
                                            : ''
                                    }`}
                                    icon={
                                        <SlidersHorizontal
                                            size={15}
                                            strokeWidth={1.9}
                                        />
                                    }
                                    onClick={() =>
                                        setFiltersOpen((prev) => !prev)
                                    }
                                    aria-expanded={filtersOpen}
                                >
                                    Filters
                                    {activeFilterCount > 0 && (
                                        <span className="asset-filters-btn__count">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </Button>
                            </div>
                        )}
                    </div>

                    {activeTab === 'employees' && filtersOpen && (
                        <div className="asset-filters-panel" role="region" aria-label="Filter Employees">
                            <div className="asset-filters-panel__header">
                                <span className="asset-filters-panel__title">
                                    Filter Employees
                                </span>
                                <div className="asset-filters-panel__actions">
                                    {activeFilterCount > 0 && (
                                        <button
                                            type="button"
                                            className="asset-filters-panel__reset"
                                            onClick={() => {
                                                setRoleFilter('All');
                                                setDeptFilter('All');
                                                setStatusFilter('All');
                                                setCurrentPage(1);
                                            }}
                                        >
                                            <RotateCcw size={13} />
                                            <span>Reset</span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="asset-filters-panel__close"
                                        onClick={() => setFiltersOpen(false)}
                                        aria-label="Close filters"
                                    >
                                        <X size={15} />
                                    </button>
                                </div>
                            </div>

                            <div className="asset-filters-panel__grid asset-filters-panel__grid--three">
                                <div className="asset-filter-field">
                                    <label htmlFor="org-filter-role">Role</label>
                                    <select
                                        id="org-filter-role"
                                        value={roleFilter}
                                        onChange={(e) => {
                                            setRoleFilter(
                                                e.target.value as
                                                    | WorkspaceRole
                                                    | 'All',
                                            );
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <option value="All">All Roles</option>
                                        <option value="Admin">Admin</option>
                                        <option value="Department Officer">
                                            Department Officer
                                        </option>
                                        <option value="Staff">Staff</option>
                                    </select>
                                </div>

                                <div className="asset-filter-field">
                                    <label htmlFor="org-filter-dept">
                                        Department
                                    </label>
                                    <select
                                        id="org-filter-dept"
                                        value={deptFilter}
                                        onChange={(e) => {
                                            setDeptFilter(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    >
                                        {departmentNames.map((d) => (
                                            <option key={d} value={d}>
                                                {d === 'All'
                                                    ? 'All Departments'
                                                    : d}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="asset-filter-field">
                                    <label htmlFor="org-filter-status">
                                        Status
                                    </label>
                                    <select
                                        id="org-filter-status"
                                        value={statusFilter}
                                        onChange={(e) => {
                                            setStatusFilter(
                                                e.target.value as
                                                    | AccountStatus
                                                    | 'All',
                                            );
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <option value="All">All Statuses</option>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">
                                            Inactive
                                        </option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="assets-main-card__body">
                    {activeTab === 'employees' ? (
                        paginatedEmployees.length === 0 ? (
                            <div className="assets-empty-state">
                                <p>No employees match your current criteria.</p>
                            </div>
                        ) : (
                            <div className="asset-table-wrapper" tabIndex={0}>
                                <table className="asset-table">
                                    <thead>
                                        <tr>
                                            <th scope="col" className="col-index">#</th>
                                            <th scope="col">Employee ID</th>
                                            <th scope="col">Full Name</th>
                                            <th scope="col">Email</th>
                                            <th scope="col">Role</th>
                                            <th scope="col">Department</th>
                                            <th scope="col">Assigned Assets</th>
                                            <th scope="col">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedEmployees.map((emp, idx) => (
                                            <tr
                                                key={emp.id}
                                                className="asset-table__row--clickable"
                                                onClick={() =>
                                                    openEditEmployee(emp)
                                                }
                                            >
                                                <td className="col-index">
                                                    {(currentPage - 1) *
                                                        PAGE_SIZE +
                                                        idx +
                                                        1}
                                                </td>
                                                <td>{emp.employeeId}</td>
                                                <td>
                                                    <div className="assigned-cell">
                                                        <Avatar
                                                            type="employee"
                                                            name={emp.name}
                                                            initials={
                                                                emp.initials
                                                            }
                                                            color={
                                                                emp.avatarColor
                                                            }
                                                            size="sm"
                                                        />
                                                        <span className="assigned-cell__name">
                                                            {emp.name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>{emp.email}</td>
                                                <td>
                                                    <Badge
                                                        tone={
                                                            ROLE_TONE[emp.role]
                                                        }
                                                    >
                                                        {emp.role}
                                                    </Badge>
                                                </td>
                                                <td>{emp.department}</td>
                                                <td>{emp.assignedAssetsCount}</td>
                                                <td>
                                                    <Badge
                                                        tone={
                                                            emp.status ===
                                                            'Active'
                                                                ? 'green'
                                                                : 'grey'
                                                        }
                                                    >
                                                        {emp.status}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )
                    ) : paginatedDepartments.length === 0 ? (
                        <div className="assets-empty-state">
                            <p>No departments match your search.</p>
                        </div>
                    ) : (
                        <div className="asset-table-wrapper" tabIndex={0}>
                            <table className="asset-table">
                                <thead>
                                    <tr>
                                        <th scope="col" className="col-index">#</th>
                                        <th scope="col">Department</th>
                                        <th scope="col">Department Officer</th>
                                        <th scope="col">Location</th>
                                        <th scope="col">Employees</th>
                                        <th scope="col">Assigned Assets</th>
                                        <th scope="col">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedDepartments.map((dept, idx) => (
                                        <tr
                                            key={dept.id}
                                            className="asset-table__row--clickable"
                                            onClick={() =>
                                                openEditDepartment(dept)
                                            }
                                        >
                                            <td className="col-index">
                                                {(currentPage - 1) * PAGE_SIZE +
                                                    idx +
                                                    1}
                                            </td>
                                            <td>
                                                <div className="assigned-cell">
                                                    <Avatar
                                                        type="department"
                                                        name={dept.name}
                                                        size="sm"
                                                    />
                                                    <span className="assigned-cell__name">
                                                        {dept.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="assigned-cell">
                                                    <Avatar
                                                        type="employee"
                                                        name={dept.officerName}
                                                        initials={
                                                            dept.officerInitials
                                                        }
                                                        color={
                                                            dept.officerAvatarColor
                                                        }
                                                        size="sm"
                                                    />
                                                    <span className="assigned-cell__name">
                                                        {dept.officerName}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>{dept.location}</td>
                                            <td>{dept.employeesCount}</td>
                                            <td>{dept.assignedAssetsCount}</td>
                                            <td>
                                                <Badge tone="green">
                                                    {dept.status}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <AssetPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    summaryText={paginationSummary}
                    onPageChange={setCurrentPage}
                />
            </section>

            {/* Add / Edit Employee Drawer */}
            <dialog
                ref={empDialogRef}
                className="fault-drawer-dialog"
                aria-labelledby="org-emp-drawer-title"
                onClose={() => setEmpDrawerOpen(false)}
                onClick={(e) => {
                    if (e.target === empDialogRef.current)
                        setEmpDrawerOpen(false);
                }}
            >
                <div className="fault-drawer">
                    <header className="fault-drawer__header">
                        <button
                            type="button"
                            className="fault-drawer__back-btn"
                            onClick={() => setEmpDrawerOpen(false)}
                            aria-label="Close Employee drawer"
                        >
                            <ChevronLeft size={18} strokeWidth={1.8} />
                        </button>
                        <h2
                            id="org-emp-drawer-title"
                            className="fault-drawer__title"
                        >
                            {editingEmployee ? 'Edit Employee' : 'Add Employee'}
                        </h2>
                    </header>

                    {empSavedId ? (
                        <DrawerSuccessState
                            title="Employee Registered Successfully!"
                            referenceLabel="Employee ID"
                            referenceId={empSavedId}
                            onClose={() => setEmpDrawerOpen(false)}
                        />
                    ) : (
                        <form
                            className="fault-drawer__body"
                            onSubmit={handleSaveEmployee}
                        >
                            <div className="fault-drawer__fields">
                                <div className={`fault-field ${empName ? 'has-value' : ''}`}>
                                    {empName && (
                                        <label htmlFor="emp-name" className="fault-field__floating-label">
                                            Full Name
                                        </label>
                                    )}
                                    <input
                                        id="emp-name"
                                        type="text"
                                        className="fault-field__control"
                                        value={empName}
                                        onChange={(e) => setEmpName(e.target.value)}
                                        placeholder="Full Name"
                                        required
                                    />
                                </div>

                                <div className="drawer-two-col-grid">
                                    <div className={`fault-field ${empId ? 'has-value' : ''}`}>
                                        {empId && (
                                            <label htmlFor="emp-id" className="fault-field__floating-label">
                                                Employee ID
                                            </label>
                                        )}
                                        <input
                                            id="emp-id"
                                            type="text"
                                            className="fault-field__control"
                                            value={empId}
                                            onChange={(e) => setEmpId(e.target.value)}
                                            placeholder="Employee ID"
                                            required
                                        />
                                    </div>

                                    <div className="fault-field has-value">
                                        <label htmlFor="emp-role" className="fault-field__floating-label">
                                            Role
                                        </label>
                                        <div className="fault-field__select-wrap">
                                            <select
                                                id="emp-role"
                                                className="fault-field__control fault-field__select"
                                                value={empRole}
                                                onChange={(e) =>
                                                    setEmpRole(e.target.value as WorkspaceRole)
                                                }
                                            >
                                                <option value="Staff">Staff</option>
                                                <option value="Department Officer">
                                                    Department Officer
                                                </option>
                                                <option value="Admin">Admin</option>
                                            </select>
                                            <ChevronDown size={15} className="fault-field__chevron" aria-hidden="true" />
                                        </div>
                                    </div>
                                </div>

                                <div className={`fault-field ${empEmail ? 'has-value' : ''}`}>
                                    {empEmail && (
                                        <label htmlFor="emp-email" className="fault-field__floating-label">
                                            Work Email
                                        </label>
                                    )}
                                    <input
                                        id="emp-email"
                                        type="email"
                                        className="fault-field__control"
                                        value={empEmail}
                                        onChange={(e) => setEmpEmail(e.target.value)}
                                        placeholder="Work Email"
                                        required
                                    />
                                </div>

                                <div className="drawer-two-col-grid">
                                    <div className="fault-field has-value">
                                        <label htmlFor="emp-dept" className="fault-field__floating-label">
                                            Department
                                        </label>
                                        <div className="fault-field__select-wrap">
                                            <select
                                                id="emp-dept"
                                                className="fault-field__control fault-field__select"
                                                value={empDept}
                                                onChange={(e) => setEmpDept(e.target.value)}
                                            >
                                                {departments.map((d) => (
                                                    <option key={d.id} value={d.name}>
                                                        {d.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown size={15} className="fault-field__chevron" aria-hidden="true" />
                                        </div>
                                    </div>

                                    <div className="fault-field has-value">
                                        <label htmlFor="emp-status" className="fault-field__floating-label">
                                            Account Status
                                        </label>
                                        <div className="fault-field__select-wrap">
                                            <select
                                                id="emp-status"
                                                className="fault-field__control fault-field__select"
                                                value={empStatus}
                                                onChange={(e) =>
                                                    setEmpStatus(e.target.value as AccountStatus)
                                                }
                                            >
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                            <ChevronDown size={15} className="fault-field__chevron" aria-hidden="true" />
                                        </div>
                                    </div>
                                </div>

                                <div className={`fault-field ${empLocation ? 'has-value' : ''}`}>
                                    {empLocation && (
                                        <label htmlFor="emp-loc" className="fault-field__floating-label">
                                            Location
                                        </label>
                                    )}
                                    <input
                                        id="emp-loc"
                                        type="text"
                                        className="fault-field__control"
                                        value={empLocation}
                                        onChange={(e) => setEmpLocation(e.target.value)}
                                        placeholder="Location (e.g. Concord Station, Lagos)"
                                    />
                                </div>
                            </div>

                            <div className="fault-drawer__actions fault-drawer__actions--compact">
                                <button
                                    type="button"
                                    className="fault-drawer__btn fault-drawer__btn--discard"
                                    onClick={() => setEmpDrawerOpen(false)}
                                >
                                    Discard
                                </button>
                                <button
                                    type="submit"
                                    className={`fault-drawer__btn fault-drawer__btn--submit ${
                                        empName.trim() && empId.trim() && empEmail.trim()
                                            ? 'is-ready'
                                            : ''
                                    }`}
                                    disabled={
                                        !empName.trim() ||
                                        !empId.trim() ||
                                        !empEmail.trim()
                                    }
                                >
                                    {editingEmployee
                                        ? 'Save Changes'
                                        : 'Register Employee'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </dialog>

            {/* Add / Edit Department Drawer */}
            <dialog
                ref={deptDialogRef}
                className="fault-drawer-dialog"
                aria-labelledby="org-dept-drawer-title"
                onClose={() => setDeptDrawerOpen(false)}
                onClick={(e) => {
                    if (e.target === deptDialogRef.current)
                        setDeptDrawerOpen(false);
                }}
            >
                <div className="fault-drawer">
                    <header className="fault-drawer__header">
                        <button
                            type="button"
                            className="fault-drawer__back-btn"
                            onClick={() => setDeptDrawerOpen(false)}
                            aria-label="Close Department drawer"
                        >
                            <ChevronLeft size={18} strokeWidth={1.8} />
                        </button>
                        <h2
                            id="org-dept-drawer-title"
                            className="fault-drawer__title"
                        >
                            {editingDept ? 'Edit Department' : 'Add Department'}
                        </h2>
                    </header>

                    {deptSavedName ? (
                        <DrawerSuccessState
                            title="Department Added Successfully!"
                            referenceLabel="Department"
                            referenceId={deptSavedName}
                            onClose={() => setDeptDrawerOpen(false)}
                        />
                    ) : (
                        <form
                            className="fault-drawer__body"
                            onSubmit={handleSaveDepartment}
                        >
                            <div className="fault-drawer__fields">
                                <div className={`fault-field ${deptName ? 'has-value' : ''}`}>
                                    {deptName && (
                                        <label htmlFor="dept-name" className="fault-field__floating-label">
                                            Department Name
                                        </label>
                                    )}
                                    <input
                                        id="dept-name"
                                        type="text"
                                        className="fault-field__control"
                                        value={deptName}
                                        onChange={(e) => setDeptName(e.target.value)}
                                        placeholder="Department Name"
                                        required
                                    />
                                </div>

                                <div className="fault-field has-value">
                                    <label htmlFor="dept-officer" className="fault-field__floating-label">
                                        Department Officer
                                    </label>
                                    <div className="fault-field__select-wrap">
                                        <select
                                            id="dept-officer"
                                            className="fault-field__control fault-field__select"
                                            value={deptOfficer}
                                            onChange={(e) =>
                                                setDeptOfficer(e.target.value)
                                            }
                                        >
                                            {employees.map((emp) => (
                                                <option
                                                    key={emp.id}
                                                    value={emp.name}
                                                >
                                                    {emp.name} ({emp.role})
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown size={15} className="fault-field__chevron" aria-hidden="true" />
                                    </div>
                                </div>

                                <div className={`fault-field ${deptLocation ? 'has-value' : ''}`}>
                                    {deptLocation && (
                                        <label htmlFor="dept-loc" className="fault-field__floating-label">
                                            Location
                                        </label>
                                    )}
                                    <input
                                        id="dept-loc"
                                        type="text"
                                        className="fault-field__control"
                                        value={deptLocation}
                                        onChange={(e) =>
                                            setDeptLocation(e.target.value)
                                        }
                                        placeholder="Department Location"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="fault-drawer__actions fault-drawer__actions--compact">
                                <button
                                    type="button"
                                    className="fault-drawer__btn fault-drawer__btn--discard"
                                    onClick={() => setDeptDrawerOpen(false)}
                                >
                                    Discard
                                </button>
                                <button
                                    type="submit"
                                    className={`fault-drawer__btn fault-drawer__btn--submit ${
                                        deptName.trim() && deptLocation.trim()
                                            ? 'is-ready'
                                            : ''
                                    }`}
                                    disabled={
                                        !deptName.trim() || !deptLocation.trim()
                                    }
                                >
                                    {editingDept
                                        ? 'Save Changes'
                                        : 'Add Department'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </dialog>
        </div>
    );
}
