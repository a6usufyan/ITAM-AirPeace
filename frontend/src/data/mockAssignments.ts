import type { AssignmentRecord } from '../types/asset';

export const TOTAL_ASSIGNMENTS_COUNT = 13696;
export const TOTAL_ASSIGNMENT_PAGES = 14;

export interface AssignableAssetOption {
    name: string;
    category: string;
    currentStatus: string;
    serialNo: string;
    currentLocation: string;
}

export interface AssignablePersonnelOption {
    name: string;
    initials: string;
    avatarColor: string;
    employeeId: string;
    department: string;
    location: string;
}

export interface AssignableDepartmentOption {
    name: string;
    officer: string;
    location: string;
}

export const ASSIGNABLE_ASSETS: AssignableAssetOption[] = [
    {
        name: 'Lenovo ThinkPad E14',
        category: 'Laptop',
        currentStatus: 'Unassigned',
        serialNo: 'MNK081125768091',
        currentLocation: 'IT Store, HQ',
    },
    {
        name: 'HP LaserJet Pro M225',
        category: 'Laptop',
        currentStatus: 'Unassigned',
        serialNo: 'MNK081125768091',
        currentLocation: 'IT Store, HQ',
    },
    {
        name: 'PCS Aura C20',
        category: 'Keyboard',
        currentStatus: 'Unassigned',
        serialNo: 'TR5678900921Y',
        currentLocation: 'GS Store, LGW',
    },
    {
        name: 'Epson Projector M3',
        category: 'Projector',
        currentStatus: 'Unassigned',
        serialNo: 'K8773VX9887121',
        currentLocation: 'IT Store, HQ',
    },
    {
        name: 'Cisco Catalyst Switch',
        category: 'Switch',
        currentStatus: 'Unassigned',
        serialNo: '78ASD988777301',
        currentLocation: 'IT Store, HQ',
    },
    {
        name: 'Anker S3 Lite',
        category: 'Scanner',
        currentStatus: 'Unassigned',
        serialNo: '56478901293299',
        currentLocation: 'GS Store, LGW',
    },
];

export const ASSIGNABLE_PERSONNEL: AssignablePersonnelOption[] = [
    {
        name: 'Mubarak Lawan',
        initials: 'ML',
        avatarColor: '#F97316',
        employeeId: 'APL-MCC-0322',
        department: 'MCC Dept.',
        location: 'MCC Office, Concord Station, Lagos',
    },
    {
        name: 'Kimberly Bernard',
        initials: 'KB',
        avatarColor: '#FF2D87',
        employeeId: 'APL-CS-0118',
        department: 'Customer Services',
        location: 'Help Desk, LGW',
    },
    {
        name: 'Henry Promise',
        initials: 'HP',
        avatarColor: '#0E7A0D',
        employeeId: 'APL-GO-0412',
        department: 'Ground Ops Dept.',
        location: 'SV Lounge, MMIA',
    },
    {
        name: 'Favour Nwanko',
        initials: 'FN',
        avatarColor: '#F5B800',
        employeeId: 'APL-GO-0289',
        department: 'Ground Ops Dept.',
        location: 'SM Office, MMIA',
    },
    {
        name: 'Sabrina Parker',
        initials: 'SP',
        avatarColor: '#7C3AED',
        employeeId: 'APL-ENG-0519',
        department: 'Engineering Dept.',
        location: 'Engineering, NAF Wing, MMIA',
    },
];

export const ASSIGNABLE_DEPARTMENTS: AssignableDepartmentOption[] = [
    {
        name: 'Ground Ops Dept.',
        officer: 'Bashir Lawan',
        location: 'Wing IV, Murtala Muhammad International Airport, Lagos',
    },
    {
        name: 'Flight Ops Dept.',
        officer: 'Capt. Tunde Bakare',
        location: 'Concord Station, Lagos',
    },
    {
        name: 'Accounting Dept.',
        officer: 'John Nwakamaye',
        location: 'Accounting, Minimah Estate',
    },
    {
        name: 'IT Dept.',
        officer: 'Stanley Ugwueze',
        location: 'IT, HQ Ikeja',
    },
    {
        name: 'Legal Dept.',
        officer: 'Ngozi Chinedu',
        location: 'Legal, HQ Ikeja',
    },
];

export const initialAssignments: AssignmentRecord[] = [
    {
        id: 1,
        assignId: 'AS072231',
        serialNo: 'QITYE987690W2',
        assetName: 'HP ProBook G10',
        assignedTo: {
            type: 'employee',
            name: 'Kimberly Bernard',
            initials: 'KB',
            avatarColor: '#FF2D87',
        },
        department: 'Customer Services',
        location: 'Help Desk, LGW',
        assignDate: 'Oct 13, 2026',
        assignOrder: 14,
        assignedBy: {
            name: 'Stanley Ugwueze',
            initials: 'SU',
            avatarColor: '#0088CC',
        },
        status: 'Active',
    },
    {
        id: 2,
        assignId: 'AST67670',
        serialNo: '67RUE98871102',
        assetName: 'Ipad Pro 13”',
        assignedTo: {
            type: 'department',
            name: 'Flight Ops Dept.',
        },
        department: 'Flight Ops Dept.',
        location: 'Concord Station, Lagos',
        assignDate: 'Oct 13, 2026',
        assignOrder: 13,
        assignedBy: {
            name: 'Taiwo Adeboye',
            initials: 'TA',
            avatarColor: '#00A3E0',
        },
        status: 'Active',
    },
    {
        id: 3,
        assignId: 'ASQ12345',
        serialNo: '877JJFK9987218',
        assetName: 'LG UltraWide 34”',
        assignedTo: {
            type: 'employee',
            name: 'Henry Promise',
            initials: 'HP',
            avatarColor: '#0E7A0D',
        },
        department: 'Ground Ops Dept.',
        location: 'SV Lounge, MMIA',
        assignDate: 'Oct 12, 2026',
        assignOrder: 12,
        assignedBy: {
            name: 'Stanley Ugwueze',
            initials: 'SU',
            avatarColor: '#0088CC',
        },
        status: 'Active',
    },
    {
        id: 4,
        assignId: 'AS765590',
        serialNo: 'BVC8789922101',
        assetName: 'MTN 5G M331',
        assignedTo: {
            type: 'employee',
            name: 'Favour Nwanko',
            initials: 'FN',
            avatarColor: '#F5B800',
        },
        department: 'Ground Ops Dept.',
        location: 'SM Office, MMIA',
        assignDate: 'Oct 12,2026',
        assignOrder: 11,
        assignedBy: {
            name: 'Ridwan Dolapo',
            initials: 'RD',
            avatarColor: '#DC2626',
        },
        status: 'Active',
    },
    {
        id: 5,
        assignId: 'ASD77643',
        serialNo: 'TR5678900921Y',
        assetName: 'PCS Aura C20',
        assignedTo: {
            type: 'employee',
            name: 'Taiwo Adebayo',
            initials: 'TA',
            avatarColor: '#00A3E0',
        },
        department: 'General Services Dept.',
        location: 'GS Dept, HQ Ikeja',
        assignDate: 'Oct 12, 2026',
        assignOrder: 10,
        assignedBy: {
            name: 'Stanley Ugwueze',
            initials: 'SU',
            avatarColor: '#0088CC',
        },
        status: 'Returned',
    },
    {
        id: 6,
        assignId: 'AS001234',
        serialNo: 'HG7756993675',
        assetName: 'HP Pro G7',
        assignedTo: {
            type: 'employee',
            name: 'Mubarak Lawan',
            initials: 'ML',
            avatarColor: '#F97316',
        },
        department: 'Customer Services',
        location: 'Call Centre II, Lagos',
        assignDate: 'Oct 12, 2026',
        assignOrder: 9,
        assignedBy: {
            name: 'Imran Muhammad',
            initials: 'IM',
            avatarColor: '#EA580C',
        },
        status: 'Returned',
    },
    {
        id: 7,
        assignId: 'ASP01122',
        serialNo: 'AZX477580912P',
        assetName: 'Dell Latitude 5540',
        assignedTo: {
            type: 'employee',
            name: 'Sabrina Parker',
            initials: 'SP',
            avatarColor: '#7C3AED',
        },
        department: 'Engineering Dept.',
        location: 'Engineering, NAF Win...',
        assignDate: 'Oct 12, 2026',
        assignOrder: 8,
        assignedBy: {
            name: 'Stanley Ugwueze',
            initials: 'SU',
            avatarColor: '#0088CC',
        },
        status: 'Active',
    },
    {
        id: 8,
        assignId: 'ASL99001',
        serialNo: 'WQ77884020010',
        assetName: 'Lenovo ThinkPad T14s',
        assignedTo: {
            type: 'department',
            name: 'Accounting Dept.',
        },
        department: 'Accounting Dept.',
        location: 'Accounting, Minimah ...',
        assignDate: 'Oct 11, 2026',
        assignOrder: 7,
        assignedBy: {
            name: 'Benjamin Nwoke',
            initials: 'BN',
            avatarColor: '#7C3AED',
        },
        status: 'Active',
    },
    {
        id: 9,
        assignId: 'ASM78210',
        serialNo: 'LP999877563211',
        assetName: 'HP LaserJet Pro M331',
        assignedTo: {
            type: 'employee',
            name: 'Aliyu Babangida',
            initials: 'AB',
            avatarColor: '#84CC16',
        },
        department: 'Customer Services',
        location: 'Call Centre I, Lagos',
        assignDate: 'Oct 11,2026',
        assignOrder: 6,
        assignedBy: {
            name: 'Stanley Ugwueze',
            initials: 'SU',
            avatarColor: '#0088CC',
        },
        status: 'Returned',
    },
    {
        id: 10,
        assignId: 'AS343457',
        serialNo: 'K8773VX9887121',
        assetName: 'Epson Projector M3',
        assignedTo: {
            type: 'employee',
            name: 'Julius Onyedikachi',
            initials: 'JO',
            avatarColor: '#0284C7',
        },
        department: 'Safety & Compliance D...',
        location: 'Safety, Minimah Estate',
        assignDate: 'Oct 10, 2026',
        assignOrder: 5,
        assignedBy: {
            name: 'Chika Nwaeze',
            initials: 'CN',
            avatarColor: '#FACC15',
        },
        status: 'Active',
    },
    {
        id: 11,
        assignId: 'AS970211',
        serialNo: '78ASD988777301',
        assetName: 'Cisco Catalyst Switch',
        assignedTo: {
            type: 'department',
            name: 'Ground Ops Dept.',
        },
        department: 'Ground Ops Dept.',
        location: 'Concord Station, Lagos',
        assignDate: 'Oct 10, 2026',
        assignOrder: 4,
        assignedBy: {
            name: 'Stanley Ugwueze',
            initials: 'SU',
            avatarColor: '#0088CC',
        },
        status: 'Active',
    },
    {
        id: 12,
        assignId: 'AS345670',
        serialNo: 'LZ1245678U8998',
        assetName: 'HP Pro G6',
        assignedTo: {
            type: 'department',
            name: 'IT Dept.',
        },
        department: 'IT Dept.',
        location: 'IT, HQ Ikeja',
        assignDate: 'Oct 10, 2026',
        assignOrder: 3,
        assignedBy: {
            name: 'Aliyu Babangida',
            initials: 'AB',
            avatarColor: '#22C55E',
        },
        status: 'Active',
    },
    {
        id: 13,
        assignId: 'AS342111',
        serialNo: 'JJY76859009128',
        assetName: 'APC Smart-UPS 1500',
        assignedTo: {
            type: 'department',
            name: 'Legal Dept.',
        },
        department: 'Legal Dept.',
        location: 'Legal, HQ Ikeja',
        assignDate: 'Oct 10, 2026',
        assignOrder: 2,
        assignedBy: {
            name: 'Stanley Ugwueze',
            initials: 'SU',
            avatarColor: '#0088CC',
        },
        status: 'Active',
    },
    {
        id: 14,
        assignId: 'AS986741',
        serialNo: '56478901293299',
        assetName: 'Anker S3 Lite',
        assignedTo: {
            type: 'department',
            name: 'Accounting Dept.',
        },
        department: 'Accounting Dept.',
        location: 'Accounting, Minimah ...',
        assignDate: 'Oct 10, 2026',
        assignOrder: 1,
        assignedBy: {
            name: 'Ngozi Chinedu',
            initials: 'NC',
            avatarColor: '#65A30D',
        },
        status: 'Active',
    },
];
