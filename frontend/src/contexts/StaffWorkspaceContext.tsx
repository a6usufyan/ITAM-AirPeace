import {
    createContext,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { initialAssignments } from '../data/mockAssignments';
import {
    initialMaintenanceRequests,
    initialStaffAssetRequests,
    MOCK_EVIDENCE_THUMBNAIL,
    mockStaffAssets,
} from '../data/mockStaffData';
import { createProductSvg } from '../data/mockAssets';
import type {
    AssetAssignee,
    AssetCategory,
    AssetRequestType,
    AssignmentRecord,
    IncidentType,
    IssueCategory,
    MaintenanceRequest,
    MissingAssetReport,
    StaffAsset,
    StaffAssetRequest,
} from '../types/asset';
import { useAuth } from './AuthContext';

export type WorkspaceRole = 'Admin' | 'Department Officer' | 'Staff';

export interface NewFaultPayload {
    affectedAsset: string;
    issueCategory: IssueCategory;
    description: string;
    issueDate: string;
    evidenceFileName?: string;
}

export interface NewMissingReportPayload {
    assetName: string;
    incidentType: IncidentType;
    lastKnownLocation: string;
    lastSeenDate: string;
    description: string;
    evidenceFileName?: string;
}

export interface NewAssetRequestPayload {
    requestType: AssetRequestType;
    /* For New Asset */
    category?: AssetCategory;
    specification?: string;
    requestReason?: string;
    justification?: string;
    /* For Replacement */
    assetToReplace?: string;
    replacementSpecification?: string;
    reasonForReplacement?: string;
    evidenceFileName?: string;
}

export interface NewAssignmentPayload {
    assetName: string;
    serialNo: string;
    assignedTo: AssetAssignee;
    department: string;
    location: string;
}

interface StaffWorkspaceContextType {
    activeRole: WorkspaceRole;
    roleOverride: WorkspaceRole | null;
    setRoleOverride: (role: WorkspaceRole | null) => void;
    staffAssets: StaffAsset[];

    /* Maintenance Requests & Report Fault Drawer */
    maintenanceRequests: MaintenanceRequest[];
    addMaintenanceRequest: (payload: NewFaultPayload) => MaintenanceRequest;
    reportFaultOpen: boolean;
    reportFaultPreselectedAsset: string;
    openReportFault: (preselectedAsset?: string) => void;
    closeReportFault: () => void;

    /* View Maintenance Request Details Drawer */
    selectedMaintenanceRequest: MaintenanceRequest | null;
    openMaintenanceDetail: (request: MaintenanceRequest) => void;
    closeMaintenanceDetail: () => void;

    /* Staff View Asset Details Drawer */
    selectedStaffAsset: StaffAsset | null;
    openStaffAssetDetail: (asset: StaffAsset) => void;
    closeStaffAssetDetail: () => void;

    /* Report Missing Asset Drawer */
    missingReports: MissingAssetReport[];
    reportMissingOpen: boolean;
    reportMissingPreselectedAsset: string;
    openReportMissing: (preselectedAsset?: string) => void;
    closeReportMissing: () => void;
    addMissingAssetReport: (payload: NewMissingReportPayload) => MissingAssetReport;

    /* Request an Asset Drawer */
    requestAssetOpen: boolean;
    openRequestAsset: () => void;
    closeRequestAsset: () => void;
    staffAssetRequests: StaffAssetRequest[];
    addStaffAssetRequest: (payload: NewAssetRequestPayload) => StaffAssetRequest;

    /* View Asset Requests Drawer (List & Detail) */
    viewAssetRequestsOpen: boolean;
    selectedAssetRequest: StaffAssetRequest | null;
    openViewAssetRequests: (initialDetailRequest?: StaffAssetRequest | null) => void;
    closeViewAssetRequests: () => void;
    selectAssetRequestDetail: (request: StaffAssetRequest | null) => void;

    /* Admin Assignments & New Assignment Drawer */
    assignments: AssignmentRecord[];
    newAssignmentOpen: boolean;
    openNewAssignment: () => void;
    closeNewAssignment: () => void;
    addAssignment: (payload: NewAssignmentPayload) => AssignmentRecord;
}

const StaffWorkspaceContext = createContext<
    StaffWorkspaceContextType | undefined
>(undefined);

export function StaffWorkspaceProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [roleOverride, setRoleOverride] = useState<WorkspaceRole | null>(
        null,
    );

    // 1. Maintenance Requests
    const [maintenanceRequests, setMaintenanceRequests] = useState<
        MaintenanceRequest[]
    >(initialMaintenanceRequests);
    const [reportFaultOpen, setReportFaultOpen] = useState(false);
    const [reportFaultPreselectedAsset, setReportFaultPreselectedAsset] =
        useState('');
    const [selectedMaintenanceRequest, setSelectedMaintenanceRequest] =
        useState<MaintenanceRequest | null>(null);

    // 2. Staff View Asset Drawer
    const [selectedStaffAsset, setSelectedStaffAsset] =
        useState<StaffAsset | null>(null);

    // 3. Report Missing Asset Drawer
    const [missingReports, setMissingReports] = useState<MissingAssetReport[]>(
        [],
    );
    const [reportMissingOpen, setReportMissingOpen] = useState(false);
    const [reportMissingPreselectedAsset, setReportMissingPreselectedAsset] =
        useState('');

    // 4. Request an Asset & View Asset Requests Drawers
    const [staffAssetRequests, setStaffAssetRequests] = useState<
        StaffAssetRequest[]
    >(initialStaffAssetRequests);
    const [requestAssetOpen, setRequestAssetOpen] = useState(false);
    const [viewAssetRequestsOpen, setViewAssetRequestsOpen] = useState(false);
    const [selectedAssetRequest, setSelectedAssetRequest] =
        useState<StaffAssetRequest | null>(null);

    // 5. Admin Assignments & New Assignment Drawer
    const [assignments, setAssignments] =
        useState<AssignmentRecord[]>(initialAssignments);
    const [newAssignmentOpen, setNewAssignmentOpen] = useState(false);

    const activeRole: WorkspaceRole = useMemo(() => {
        if (roleOverride) return roleOverride;
        return user?.role || 'Admin';
    }, [roleOverride, user?.role]);

    /* --- Report Fault Actions --- */
    const openReportFault = (preselectedAsset = '') => {
        setSelectedStaffAsset(null);
        setReportFaultPreselectedAsset(preselectedAsset);
        setReportFaultOpen(true);
    };

    const closeReportFault = () => {
        setReportFaultOpen(false);
        setReportFaultPreselectedAsset('');
    };

    const addMaintenanceRequest = (
        payload: NewFaultPayload,
    ): MaintenanceRequest => {
        const nextId = maintenanceRequests.length + 1;
        const newRequest: MaintenanceRequest = {
            id: nextId,
            requestId: 'MR09800',
            affectedAsset: payload.affectedAsset,
            issueCategory: payload.issueCategory,
            description: payload.description,
            status: 'Open',
            dateSubmitted: payload.issueDate || 'Oct 11, 2026',
            detailDateSubmitted: payload.issueDate || '20 Nov, 2025',
            submittedOrder: maintenanceRequests.length + 10,
            evidenceFileName: payload.evidenceFileName,
            evidenceThumbUrl: MOCK_EVIDENCE_THUMBNAIL,
            history: [
                {
                    id: `m-${nextId}-2`,
                    title: 'Maintenance in Progress',
                    actor: 'Stanley Ugwueze',
                    roleLabel: 'admin',
                    date: 'Dec 5, 2026',
                    active: true,
                    dotColor: 'red',
                },
                {
                    id: `m-${nextId}-1`,
                    title: 'Request Submitted',
                    actor: 'Mubarak Lawan',
                    roleLabel: 'staff',
                    date: payload.issueDate || 'Nov 20, 2026',
                    dotColor: 'hollow',
                },
            ],
        };

        setMaintenanceRequests((prev) => [newRequest, ...prev]);
        return newRequest;
    };

    /* --- View Maintenance Detail Actions --- */
    const openMaintenanceDetail = (request: MaintenanceRequest) => {
        setSelectedMaintenanceRequest(request);
    };

    const closeMaintenanceDetail = () => {
        setSelectedMaintenanceRequest(null);
    };

    /* --- View Staff Asset Detail Actions --- */
    const openStaffAssetDetail = (asset: StaffAsset) => {
        setSelectedStaffAsset(asset);
    };

    const closeStaffAssetDetail = () => {
        setSelectedStaffAsset(null);
    };

    /* --- Report Missing Asset Actions --- */
    const openReportMissing = (preselectedAsset = '') => {
        setSelectedStaffAsset(null);
        setReportMissingPreselectedAsset(preselectedAsset);
        setReportMissingOpen(true);
    };

    const closeReportMissing = () => {
        setReportMissingOpen(false);
        setReportMissingPreselectedAsset('');
    };

    const addMissingAssetReport = (
        payload: NewMissingReportPayload,
    ): MissingAssetReport => {
        const report: MissingAssetReport = {
            id: missingReports.length + 1,
            assetName: payload.assetName,
            incidentType: payload.incidentType,
            lastKnownLocation: payload.lastKnownLocation,
            lastSeenDate: payload.lastSeenDate,
            description: payload.description,
            evidenceFileName: payload.evidenceFileName,
            dateReported: 'Nov 30, 2026',
        };
        setMissingReports((prev) => [report, ...prev]);
        return report;
    };

    /* --- Request an Asset Actions --- */
    const openRequestAsset = () => {
        setRequestAssetOpen(true);
    };

    const closeRequestAsset = () => {
        setRequestAssetOpen(false);
    };

    const addStaffAssetRequest = (
        payload: NewAssetRequestPayload,
    ): StaffAssetRequest => {
        const nextId = staffAssetRequests.length + 1;
        const isReplacement = payload.requestType === 'Replacement';
        const matchedStaffAsset = mockStaffAssets.find(
            (a) => a.name === payload.assetToReplace,
        );

        const category: AssetCategory = isReplacement
            ? matchedStaffAsset?.category || 'Laptop'
            : payload.category || 'Desktop';

        const derivedName = isReplacement
            ? payload.replacementSpecification?.split(' ')[0]
                ? `${payload.replacementSpecification.slice(0, 22)}`
                : `${payload.assetToReplace || 'Asset'} Replacement`
            : payload.specification?.slice(0, 20) ||
              `New ${category}`;

        const created: StaffAssetRequest = {
            id: nextId,
            requestId: 'AR52118',
            requestType: payload.requestType,
            assetName: derivedName,
            category,
            status: 'Pending',
            dateSubmitted: 'Nov 20, 2026',
            detailDateSubmitted: 'Nov 20, 2026',
            submittedOrder: staffAssetRequests.length + 10,
            specification: payload.specification,
            justification: payload.justification,
            requestReason: payload.requestReason,
            replacementFor: payload.assetToReplace,
            reasonForReplacement: payload.reasonForReplacement,
            thumbnailUrl:
                !isReplacement && category === 'Desktop'
                    ? createProductSvg('desktop')
                    : undefined,
            history: [
                {
                    id: `ar-${nextId}-2`,
                    title: 'Request Under Review',
                    actor: 'Stanley Ugwueze',
                    roleLabel: 'admin',
                    date: 'Nov 23, 2026',
                    active: true,
                    dotColor: 'blue',
                },
                {
                    id: `ar-${nextId}-1`,
                    title: 'Request Submitted',
                    actor: 'Mubarak Lawan',
                    roleLabel: 'staff',
                    date: 'Nov 20, 2026',
                    dotColor: 'hollow',
                },
            ],
        };

        setStaffAssetRequests((prev) => [created, ...prev]);
        return created;
    };

    /* --- View Asset Requests Drawer Actions --- */
    const openViewAssetRequests = (
        initialDetailRequest: StaffAssetRequest | null = null,
    ) => {
        setSelectedAssetRequest(initialDetailRequest);
        setViewAssetRequestsOpen(true);
    };

    const closeViewAssetRequests = () => {
        setViewAssetRequestsOpen(false);
        setSelectedAssetRequest(null);
    };

    const selectAssetRequestDetail = (request: StaffAssetRequest | null) => {
        setSelectedAssetRequest(request);
    };

    /* --- Admin Assignments Actions --- */
    const openNewAssignment = () => {
        setNewAssignmentOpen(true);
    };

    const closeNewAssignment = () => {
        setNewAssignmentOpen(false);
    };

    const addAssignment = (
        payload: NewAssignmentPayload,
    ): AssignmentRecord => {
        const nextId = assignments.length + 1;
        const created: AssignmentRecord = {
            id: nextId,
            assignId: 'AS024567',
            serialNo: payload.serialNo,
            assetName: payload.assetName,
            assignedTo: payload.assignedTo,
            department: payload.department,
            location: payload.location,
            assignDate: 'Oct 13, 2026',
            assignOrder: assignments.length + 10,
            assignedBy: {
                name: user?.name || 'Stanley Ugwueze',
                initials: 'SU',
                avatarColor: '#0088CC',
            },
            status: 'Active',
        };
        setAssignments((prev) => [created, ...prev]);
        return created;
    };

    return (
        <StaffWorkspaceContext.Provider
            value={{
                activeRole,
                roleOverride,
                setRoleOverride,
                staffAssets: mockStaffAssets,
                maintenanceRequests,
                addMaintenanceRequest,
                reportFaultOpen,
                reportFaultPreselectedAsset,
                openReportFault,
                closeReportFault,
                selectedMaintenanceRequest,
                openMaintenanceDetail,
                closeMaintenanceDetail,
                selectedStaffAsset,
                openStaffAssetDetail,
                closeStaffAssetDetail,
                missingReports,
                reportMissingOpen,
                reportMissingPreselectedAsset,
                openReportMissing,
                closeReportMissing,
                addMissingAssetReport,
                requestAssetOpen,
                openRequestAsset,
                closeRequestAsset,
                staffAssetRequests,
                addStaffAssetRequest,
                viewAssetRequestsOpen,
                selectedAssetRequest,
                openViewAssetRequests,
                closeViewAssetRequests,
                selectAssetRequestDetail,
                assignments,
                newAssignmentOpen,
                openNewAssignment,
                closeNewAssignment,
                addAssignment,
            }}
        >
            {children}
        </StaffWorkspaceContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStaffWorkspace() {
    const context = useContext(StaffWorkspaceContext);
    if (!context) {
        throw new Error(
            'useStaffWorkspace must be used within a StaffWorkspaceProvider',
        );
    }
    return context;
}
