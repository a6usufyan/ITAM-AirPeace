export type AssetStatus =
    | 'In Use'
    | 'Unassigned'
    | 'Maintenance'
    | 'In Transit'
    | 'EOL';

export type AssetCondition =
    | 'Excellent'
    | 'Good'
    | 'Bad'
    | 'Damaged';

export type WarrantyState =
    | 'Active'
    | 'Expired'
    | 'Expiring';

export type AssetCategory =
    | 'Laptop'
    | 'Tablet'
    | 'Monitor'
    | 'Router'
    | 'Keyboard'
    | 'Desktop'
    | 'Printer'
    | 'Projector'
    | 'Switch'
    | 'UPS'
    | 'Scanner'
    | 'Mouse'
    | 'Radio';

export interface AssetAssignee {
    type: 'employee' | 'department';
    name: string;
    initials?: string;
    avatarColor?: string;
}

export interface Asset {
    id: number;
    assetId: string;
    serialNo: string;
    name: string;
    gridName?: string;
    category: AssetCategory;
    gridCategory?: AssetCategory;
    status: AssetStatus;
    assignedTo: AssetAssignee | null;
    department?: string;
    location: string;
    gridLocation?: string;
    lastUpdated: string;
    updatedAtOrder: number;
    warranty: WarrantyState;
    warrantyExpiry?: string;
    condition: AssetCondition;
    imageUrl: string;
}

export interface StaffAsset {
    id: number;
    assetId: string;
    gridAssetId?: string;
    serialNo: string;
    detailSerialNo?: string;
    name: string;
    category: AssetCategory;
    status: AssetStatus;
    assignedDate: string;
    assignedOrder: number;
    condition: AssetCondition;
    location: string;
    detailDepartment?: string;
    detailLocationLine1?: string;
    detailLocationLine2?: string;
    warrantyStatus?: WarrantyState;
    warrantyExpiry?: string;
    imageUrl: string;
}

export interface RequestTimelineStep {
    id: string;
    title: string;
    actor: string;
    roleLabel: string;
    date: string;
    active?: boolean;
    dotColor?: 'blue' | 'red' | 'dark' | 'hollow';
}

export type MaintenanceRequestStatus = 'Open' | 'Pending' | 'Closed';

export type IssueCategory =
    | 'Network/Connectivity'
    | 'Power/Battery Problem'
    | 'Hardware Failure'
    | 'Physical Damage'
    | 'Software Problem'
    | 'Other';

export interface MaintenanceLog {
    id: string;
    workPerformed: string;
    loggedBy: string;
    date: string;
    statusAfter: MaintenanceRequestStatus;
    postCondition?: AssetCondition;
}

export interface MaintenanceRequest {
    id: number;
    requestId: string;
    affectedAsset: string;
    issueCategory: IssueCategory;
    description: string;
    status: MaintenanceRequestStatus;
    dateSubmitted: string;
    detailDateSubmitted?: string;
    submittedOrder: number;
    reportedBy?: string;
    department?: string;
    clearedByDeptOfficer?: boolean;
    evidenceFileName?: string;
    evidenceThumbUrl?: string;
    history: RequestTimelineStep[];
    logs?: MaintenanceLog[];
}

export type AssetRequestType = 'New Asset' | 'Replacement';
export type AssetRequestStatus = 'Pending' | 'Closed';

export interface StaffAssetRequest {
    id: number;
    requestId: string;
    requestType: AssetRequestType;
    assetName: string;
    category: AssetCategory;
    status: AssetRequestStatus;
    dateSubmitted: string;
    detailDateSubmitted?: string;
    submittedOrder: number;
    requesterName?: string;
    requesterDepartment?: string;
    clearedByDeptOfficer?: boolean;
    adminDecision?: 'Pending' | 'Approved' | 'Rejected' | 'Resolved';
    reviewComment?: string;
    /* For New Asset requests */
    specification?: string;
    justification?: string;
    requestReason?: string;
    /* For Replacement requests */
    replacementFor?: string;
    reasonForReplacement?: string;
    /* Visual thumbnail or placeholder */
    thumbnailUrl?: string;
    history: RequestTimelineStep[];
}

export type AssignmentStatus = 'Active' | 'Returned';
export type AssignmentTargetType = 'Personnel' | 'Department';

export interface AssignmentRecord {
    id: number;
    assignId: string;
    assetId?: string;
    category?: AssetCategory;
    serialNo: string;
    assetName: string;
    assignedTo: AssetAssignee;
    department: string;
    location: string;
    assignDate: string;
    assignOrder: number;
    assignedBy: {
        name: string;
        initials: string;
        avatarColor: string;
    };
    status: AssignmentStatus;
    returnDate?: string;
    returnCondition?: AssetCondition;
    returnNotes?: string;
}

export type IncidentType =
    | 'Suspected theft'
    | 'Lost in transit'
    | 'Misplaced on premises'
    | 'Unaccounted after shift'
    | 'Other';

export type MissingReportStatus = 'Open' | 'Under Investigation' | 'Resolved';

export interface MissingAssetReport {
    id: number;
    reportId?: string;
    assetName: string;
    incidentType: IncidentType;
    lastKnownLocation: string;
    lastSeenDate: string;
    description: string;
    evidenceFileName?: string;
    dateReported: string;
    reportedBy?: string;
    department?: string;
    status?: MissingReportStatus;
    history?: RequestTimelineStep[];
}

export type ViewMode = 'table' | 'grid';

export type SortOption = 'recents' | 'name-asc' | 'name-desc' | 'status' | 'category';

export interface AssetFilterState {
    status: AssetStatus | 'All';
    category: AssetCategory | 'All';
    condition: AssetCondition | 'All';
    warranty: WarrantyState | 'All';
    dateFrom: string;
    dateTo: string;
    departmentLocation: string;
}

export interface MaintenanceFilterState {
    status: MaintenanceRequestStatus | 'All';
    issueCategory: IssueCategory | 'All';
}
