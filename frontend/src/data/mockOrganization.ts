import type { WorkspaceRole } from '../contexts/StaffWorkspaceContext';

export type AccountStatus = 'Active' | 'Inactive';

export interface OrganizationEmployee {
    id: number;
    employeeId: string;
    name: string;
    initials: string;
    avatarColor: string;
    email: string;
    role: WorkspaceRole;
    department: string;
    location: string;
    assignedAssetsCount: number;
    status: AccountStatus;
}

export interface OrganizationDepartment {
    id: number;
    name: string;
    officerName: string;
    officerInitials: string;
    officerAvatarColor: string;
    location: string;
    employeesCount: number;
    assignedAssetsCount: number;
    status: AccountStatus;
}

export const INITIAL_EMPLOYEES: OrganizationEmployee[] = [
    {
        id: 1,
        employeeId: 'APL-IT-0001',
        name: 'Stanley Ugwueze',
        initials: 'SU',
        avatarColor: '#0088CC',
        email: 'stanley.ugwueze@flyairpeace.com',
        role: 'Admin',
        department: 'IT Dept.',
        location: 'IT, HQ Ikeja',
        assignedAssetsCount: 3,
        status: 'Active',
    },
    {
        id: 2,
        employeeId: 'APL-GOP-0042',
        name: 'Bashir Lawan',
        initials: 'BL',
        avatarColor: '#0f766e',
        email: 'bashir.lawan@flyairpeace.com',
        role: 'Department Officer',
        department: 'Ground Ops Dept.',
        location: 'Wing IV, MMIA, Lagos',
        assignedAssetsCount: 2,
        status: 'Active',
    },
    {
        id: 3,
        employeeId: 'APL-MCC-0018',
        name: 'John Nwakamaye',
        initials: 'JN',
        avatarColor: '#2563eb',
        email: 'john.nwakamaye@flyairpeace.com',
        role: 'Department Officer',
        department: 'MCC Dept.',
        location: 'MCC Office, Concord Station',
        assignedAssetsCount: 2,
        status: 'Active',
    },
    {
        id: 4,
        employeeId: 'APL-MCC-0322',
        name: 'Mubarak Lawan',
        initials: 'ML',
        avatarColor: '#f58220',
        email: 'mubarak.lawan@flyairpeace.com',
        role: 'Staff',
        department: 'MCC Dept.',
        location: 'MCC Office, Concord Station',
        assignedAssetsCount: 6,
        status: 'Active',
    },
    {
        id: 5,
        employeeId: 'APL-CS-0114',
        name: 'Kimberly Bernard',
        initials: 'KB',
        avatarColor: '#e11d74',
        email: 'kimberly.bernard@flyairpeace.com',
        role: 'Staff',
        department: 'Customer Services',
        location: 'Help Desk, LGW',
        assignedAssetsCount: 2,
        status: 'Active',
    },
    {
        id: 6,
        employeeId: 'APL-GOP-0190',
        name: 'Henry Promise',
        initials: 'HP',
        avatarColor: '#15803d',
        email: 'henry.promise@flyairpeace.com',
        role: 'Staff',
        department: 'Ground Ops Dept.',
        location: 'SV Lounge, MMIA',
        assignedAssetsCount: 2,
        status: 'Active',
    },
    {
        id: 7,
        employeeId: 'APL-GOP-0205',
        name: 'Favour Nwanko',
        initials: 'FN',
        avatarColor: '#eab308',
        email: 'favour.nwanko@flyairpeace.com',
        role: 'Staff',
        department: 'Ground Ops Dept.',
        location: 'SM Office, MMIA',
        assignedAssetsCount: 1,
        status: 'Active',
    },
    {
        id: 8,
        employeeId: 'APL-CS-0188',
        name: 'Taiwo Adebayo',
        initials: 'TA',
        avatarColor: '#06b6d4',
        email: 'taiwo.adebayo@flyairpeace.com',
        role: 'Staff',
        department: 'Customer Services',
        location: 'Call Centre II, Lagos',
        assignedAssetsCount: 2,
        status: 'Active',
    },
    {
        id: 9,
        employeeId: 'APL-ENG-0076',
        name: 'Sabrina Parker',
        initials: 'SP',
        avatarColor: '#7c3aed',
        email: 'sabrina.parker@flyairpeace.com',
        role: 'Department Officer',
        department: 'Engineering Dept.',
        location: 'Engineering, NAF Wing',
        assignedAssetsCount: 3,
        status: 'Active',
    },
    {
        id: 10,
        employeeId: 'APL-SAF-0091',
        name: 'Julius Onyedikachi',
        initials: 'JO',
        avatarColor: '#1d4ed8',
        email: 'julius.onyedikachi@flyairpeace.com',
        role: 'Staff',
        department: 'Safety & Compliance Dept.',
        location: 'Safety, Minimah Estate',
        assignedAssetsCount: 1,
        status: 'Inactive',
    },
];

export const INITIAL_DEPARTMENTS: OrganizationDepartment[] = [
    {
        id: 1,
        name: 'IT Dept.',
        officerName: 'Stanley Ugwueze',
        officerInitials: 'SU',
        officerAvatarColor: '#0088CC',
        location: 'IT, HQ Ikeja',
        employeesCount: 14,
        assignedAssetsCount: 48,
        status: 'Active',
    },
    {
        id: 2,
        name: 'Ground Ops Dept.',
        officerName: 'Bashir Lawan',
        officerInitials: 'BL',
        officerAvatarColor: '#0f766e',
        location: 'Wing IV, MMIA, Lagos',
        employeesCount: 32,
        assignedAssetsCount: 64,
        status: 'Active',
    },
    {
        id: 3,
        name: 'MCC Dept.',
        officerName: 'John Nwakamaye',
        officerInitials: 'JN',
        officerAvatarColor: '#2563eb',
        location: 'MCC Office, Concord Station',
        employeesCount: 18,
        assignedAssetsCount: 42,
        status: 'Active',
    },
    {
        id: 4,
        name: 'Flight Ops Dept.',
        officerName: 'Taiwo Adeboye',
        officerInitials: 'TA',
        officerAvatarColor: '#06b6d4',
        location: 'Concord Station, Lagos',
        employeesCount: 26,
        assignedAssetsCount: 51,
        status: 'Active',
    },
    {
        id: 5,
        name: 'Customer Services',
        officerName: 'Imran Muhammad',
        officerInitials: 'IM',
        officerAvatarColor: '#d97706',
        location: 'Call Centre I & II, Ikeja',
        employeesCount: 40,
        assignedAssetsCount: 73,
        status: 'Active',
    },
    {
        id: 6,
        name: 'Engineering Dept.',
        officerName: 'Sabrina Parker',
        officerInitials: 'SP',
        officerAvatarColor: '#7c3aed',
        location: 'Engineering, NAF Wing',
        employeesCount: 22,
        assignedAssetsCount: 39,
        status: 'Active',
    },
    {
        id: 7,
        name: 'Accounting Dept.',
        officerName: 'Benjamin Nwoke',
        officerInitials: 'BN',
        officerAvatarColor: '#7c3aed',
        location: 'Accounting, Minimah Estate',
        employeesCount: 15,
        assignedAssetsCount: 28,
        status: 'Active',
    },
    {
        id: 8,
        name: 'Safety & Compliance Dept.',
        officerName: 'Chika Nwaeze',
        officerInitials: 'CN',
        officerAvatarColor: '#eab308',
        location: 'Safety, Minimah Estate',
        employeesCount: 11,
        assignedAssetsCount: 19,
        status: 'Active',
    },
];
