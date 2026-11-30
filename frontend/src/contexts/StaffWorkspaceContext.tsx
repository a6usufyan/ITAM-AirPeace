import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import {
    computeInitials,
    getCategoryImageSvg,
    itamApi,
    mapApiAssetRequestToUi,
    mapApiAssetToStaffAsset,
    mapApiAssetToUi,
    mapApiAssignmentToUi,
    mapApiMaintenanceToUi,
    mapApiMissingReportToUi,
    mapUiConditionToBackend,
    mapUiIncidentTypeToBackend,
    mapUiMaintenanceStatusToBackend,
    mapUiMissingStatusToBackend,
    mapUiStatusToBackend,
    pickAvatarColor,
    resolveBackendCategoryId,
    type ApiAssetCategory,
    type ApiDepartment,
    type ApiRole,
    type ApiUser,
} from '../lib/itamApi';
import type {
    Asset,
    AssetAssignee,
    AssetCategory,
    AssetCondition,
    AssetRequestType,
    AssetStatus,
    AssignmentRecord,
    IncidentType,
    IssueCategory,
    MaintenanceRequest,
    MissingAssetReport,
    MissingReportStatus,
    StaffAsset,
    StaffAssetRequest,
    WarrantyState,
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
    assetId?: number;
    userId?: number;
}

export interface NewAssetPayload {
    name: string;
    serialNo: string;
    category: AssetCategory;
    status: AssetStatus;
    condition: AssetCondition;
    department?: string;
    location: string;
    warranty: WarrantyState;
    warrantyExpiry?: string;
    imageUrl?: string;
}

export interface OpenNewAssignmentOptions {
    preselectedAsset?: string;
    preselectedTarget?: string;
    targetType?: 'Personnel' | 'Department';
}

export type AssetRequestReviewDecision =
    | 'cleared'
    | 'approved'
    | 'rejected'
    | 'resolved';

function formatTodayShort(): string {
    return new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function normalizeDateForApi(input?: string): string {
    if (!input) return new Date().toISOString().slice(0, 10);
    const parsed = new Date(input);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString().slice(0, 10);
    }
    return new Date().toISOString().slice(0, 10);
}

interface StaffWorkspaceContextType {
    activeRole: WorkspaceRole;
    officerDepartment: string;
    workspaceLoading: boolean;
    workspaceError: string | null;
    refreshWorkspace: () => Promise<void>;

    /* Live Organization & Metadata Lists */
    departments: ApiDepartment[];
    employees: ApiUser[];
    categories: ApiAssetCategory[];
    roles: ApiRole[];

    /* Staff Assets */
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
    clearMaintenanceRequest: (requestId: number) => void;
    addMaintenanceLog: (
        requestId: number,
        workPerformed: string,
        nextStatus: 'Open' | 'Pending' | 'Closed',
        postCondition?: AssetCondition,
    ) => void;

    /* Staff View Asset Details Drawer */
    selectedStaffAsset: StaffAsset | null;
    openStaffAssetDetail: (asset: StaffAsset) => void;
    closeStaffAssetDetail: () => void;

    /* Report Missing Asset Drawer & Admin Missing Reports Drawer */
    missingReports: MissingAssetReport[];
    reportMissingOpen: boolean;
    reportMissingPreselectedAsset: string;
    openReportMissing: (preselectedAsset?: string) => void;
    closeReportMissing: () => void;
    addMissingAssetReport: (payload: NewMissingReportPayload) => MissingAssetReport;
    adminMissingReportsOpen: boolean;
    selectedMissingReport: MissingAssetReport | null;
    openAdminMissingReports: (initial?: MissingAssetReport | null) => void;
    closeAdminMissingReports: () => void;
    selectMissingReport: (report: MissingAssetReport | null) => void;
    updateMissingReportStatus: (
        id: number,
        nextStatus: MissingReportStatus,
        note?: string,
    ) => void;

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

    /* Admin IT Assets & Drawers (Add/Edit, Import, Detail) */
    adminAssets: Asset[];
    addAssetOpen: boolean;
    editingAsset: Asset | null;
    openAddAsset: () => void;
    openEditAsset: (asset: Asset) => void;
    closeAddAsset: () => void;
    addAsset: (payload: NewAssetPayload) => Asset;
    updateAsset: (id: number, payload: NewAssetPayload) => Asset | null;
    importAssets: (records: NewAssetPayload[]) => Asset[];
    retireAsset: (id: number) => void;

    importAssetsOpen: boolean;
    openImportAssets: () => void;
    closeImportAssets: () => void;

    selectedAdminAsset: Asset | null;
    openAdminAssetDetail: (asset: Asset) => void;
    closeAdminAssetDetail: () => void;

    /* Admin Assignments, New Assignment & Detail Drawers */
    assignments: AssignmentRecord[];
    newAssignmentOpen: boolean;
    newAssignmentPreselect: OpenNewAssignmentOptions | null;
    openNewAssignment: (options?: OpenNewAssignmentOptions) => void;
    closeNewAssignment: () => void;
    addAssignment: (payload: NewAssignmentPayload) => AssignmentRecord;
    selectedAssignment: AssignmentRecord | null;
    openAssignmentDetail: (assignment: AssignmentRecord) => void;
    closeAssignmentDetail: () => void;
    returnAssignment: (
        assignId: string,
        returnCondition: AssetCondition,
        postReturnStatus: 'Unassigned' | 'Maintenance',
        returnNotes?: string,
    ) => void;

    /* Admin / Officer Asset Requests Review Drawer */
    adminAssetRequestsOpen: boolean;
    selectedAdminAssetRequest: StaffAssetRequest | null;
    openAdminAssetRequests: (initialDetailRequest?: StaffAssetRequest | null) => void;
    closeAdminAssetRequests: () => void;
    selectAdminAssetRequest: (request: StaffAssetRequest | null) => void;
    reviewAssetRequest: (
        requestId: number,
        decision: AssetRequestReviewDecision,
        comment?: string,
    ) => void;
}

const StaffWorkspaceContext = createContext<
    StaffWorkspaceContextType | undefined
>(undefined);

export function StaffWorkspaceProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();

    const [workspaceLoading, setWorkspaceLoading] = useState(false);
    const [workspaceError, setWorkspaceError] = useState<string | null>(null);

    // Live Reference Entities
    const [departments, setDepartments] = useState<ApiDepartment[]>([]);
    const [employees, setEmployees] = useState<ApiUser[]>([]);
    const [categories, setCategories] = useState<ApiAssetCategory[]>([]);
    const [roles, setRoles] = useState<ApiRole[]>([]);

    // 1. Staff Assets & Maintenance Requests
    const [staffAssets, setStaffAssets] = useState<StaffAsset[]>([]);
    const [maintenanceRequests, setMaintenanceRequests] = useState<
        MaintenanceRequest[]
    >([]);
    const [reportFaultOpen, setReportFaultOpen] = useState(false);
    const [reportFaultPreselectedAsset, setReportFaultPreselectedAsset] =
        useState('');
    const [selectedMaintenanceRequest, setSelectedMaintenanceRequest] =
        useState<MaintenanceRequest | null>(null);

    // 2. Staff View Asset Drawer
    const [selectedStaffAsset, setSelectedStaffAsset] =
        useState<StaffAsset | null>(null);

    // 3. Report Missing Asset & Admin Missing Reports Drawers
    const [missingReports, setMissingReports] = useState<MissingAssetReport[]>(
        [],
    );
    const [reportMissingOpen, setReportMissingOpen] = useState(false);
    const [reportMissingPreselectedAsset, setReportMissingPreselectedAsset] =
        useState('');
    const [adminMissingReportsOpen, setAdminMissingReportsOpen] =
        useState(false);
    const [selectedMissingReport, setSelectedMissingReport] =
        useState<MissingAssetReport | null>(null);

    // 4. Request an Asset & View Asset Requests Drawers
    const [staffAssetRequests, setStaffAssetRequests] = useState<
        StaffAssetRequest[]
    >([]);
    const [requestAssetOpen, setRequestAssetOpen] = useState(false);
    const [viewAssetRequestsOpen, setViewAssetRequestsOpen] = useState(false);
    const [selectedAssetRequest, setSelectedAssetRequest] =
        useState<StaffAssetRequest | null>(null);

    // 5. Admin IT Assets & Drawers
    const [adminAssets, setAdminAssets] = useState<Asset[]>([]);
    const [addAssetOpen, setAddAssetOpen] = useState(false);
    const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
    const [importAssetsOpen, setImportAssetsOpen] = useState(false);
    const [selectedAdminAsset, setSelectedAdminAsset] = useState<Asset | null>(
        null,
    );

    // 6. Admin Assignments & New Assignment / Detail Drawers
    const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
    const [newAssignmentOpen, setNewAssignmentOpen] = useState(false);
    const [newAssignmentPreselect, setNewAssignmentPreselect] =
        useState<OpenNewAssignmentOptions | null>(null);
    const [selectedAssignment, setSelectedAssignment] =
        useState<AssignmentRecord | null>(null);

    // 7. Admin Asset Requests Review Drawer
    const [adminAssetRequestsOpen, setAdminAssetRequestsOpen] = useState(false);
    const [selectedAdminAssetRequest, setSelectedAdminAssetRequest] =
        useState<StaffAssetRequest | null>(null);

    const activeRole: WorkspaceRole = useMemo(() => {
        return user?.role || 'Admin';
    }, [user?.role]);

    const officerDepartment = useMemo(
        () => user?.department || departments[0]?.name || 'GroundOps',
        [user?.department, departments],
    );

    /* --- Hydrate Workspace From Live Laravel API --- */
    const refreshWorkspace = useCallback(async () => {
        if (!user) {
            setAdminAssets([]);
            setStaffAssets([]);
            setAssignments([]);
            setMaintenanceRequests([]);
            setStaffAssetRequests([]);
            setMissingReports([]);
            setDepartments([]);
            setEmployees([]);
            setCategories([]);
            setRoles([]);
            return;
        }

        setWorkspaceLoading(true);
        setWorkspaceError(null);

        try {
            const isAdmin = user.role === 'Admin';
            const canListUsers =
                user.role === 'Admin' || user.role === 'Department Officer';

            const [
                deptsRes,
                catsRes,
                assetsRes,
                myAssetsRes,
                assignmentsRes,
                maintRes,
                assetReqsRes,
                missingRes,
                usersRes,
                rolesRes,
            ] = await Promise.allSettled([
                itamApi.fetchDepartments(),
                itamApi.fetchCategories(),
                itamApi.fetchAssets(),
                itamApi.fetchMyAssets(),
                itamApi.fetchAssignments(),
                itamApi.fetchMaintenanceRequests(),
                itamApi.fetchAssetRequests(),
                itamApi.fetchMissingReports(),
                canListUsers ? itamApi.fetchUsers() : Promise.resolve([]),
                isAdmin ? itamApi.fetchRoles() : Promise.resolve([]),
            ]);

            const deptList =
                deptsRes.status === 'fulfilled' ? deptsRes.value : [];
            setDepartments(deptList);
            const deptMap = new Map<number, string>(
                deptList.map((d) => [d.id, d.name]),
            );

            if (catsRes.status === 'fulfilled') {
                setCategories(catsRes.value);
            }
            if (usersRes.status === 'fulfilled') {
                setEmployees(usersRes.value);
            }
            if (rolesRes.status === 'fulfilled') {
                setRoles(rolesRes.value);
            }
            if (assetsRes.status === 'fulfilled') {
                setAdminAssets(assetsRes.value.map(mapApiAssetToUi));
            }
            if (myAssetsRes.status === 'fulfilled') {
                setStaffAssets(myAssetsRes.value.map(mapApiAssetToStaffAsset));
            }
            if (assignmentsRes.status === 'fulfilled') {
                setAssignments(assignmentsRes.value.map(mapApiAssignmentToUi));
            }
            if (maintRes.status === 'fulfilled') {
                setMaintenanceRequests(
                    maintRes.value.map((m) => mapApiMaintenanceToUi(m, deptMap)),
                );
            }
            if (assetReqsRes.status === 'fulfilled') {
                setStaffAssetRequests(
                    assetReqsRes.value.map(mapApiAssetRequestToUi),
                );
            }
            if (missingRes.status === 'fulfilled') {
                setMissingReports(
                    missingRes.value.map(mapApiMissingReportToUi),
                );
            }
        } catch (err) {
            console.error('Failed to load ITAM workspace data:', err);
            setWorkspaceError('Unable to load live ITAM data from server.');
        } finally {
            setWorkspaceLoading(false);
        }
    }, [user]);

    useEffect(() => {
        void refreshWorkspace();
    }, [refreshWorkspace]);

    const resolveDepartmentId = useCallback(
        (deptName?: string): number | null => {
            if (!deptName) return null;
            const lower = deptName.trim().toLowerCase();
            const found = departments.find(
                (d) =>
                    d.name.toLowerCase() === lower ||
                    d.code.toLowerCase() === lower,
            );
            return found?.id ?? null;
        },
        [departments],
    );

    const resolveAssetByNameOrSerial = useCallback(
        (nameOrSerial: string): { id: number; name: string } | null => {
            const lower = nameOrSerial.trim().toLowerCase();
            const fromStaff = staffAssets.find(
                (a) =>
                    a.name.toLowerCase() === lower ||
                    a.assetId.toLowerCase() === lower ||
                    a.serialNo.toLowerCase() === lower,
            );
            if (fromStaff) return { id: fromStaff.id, name: fromStaff.name };

            const fromAdmin = adminAssets.find(
                (a) =>
                    a.name.toLowerCase() === lower ||
                    a.assetId.toLowerCase() === lower ||
                    a.serialNo.toLowerCase() === lower,
            );
            if (fromAdmin) return { id: fromAdmin.id, name: fromAdmin.name };
            return null;
        },
        [staffAssets, adminAssets],
    );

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
        const tempId = Date.now();
        const actorName = user?.name || 'Staff Member';
        const today = formatTodayShort();
        const optimistic: MaintenanceRequest = {
            id: tempId,
            requestId: `MR${String(tempId).slice(-5)}`,
            affectedAsset: payload.affectedAsset,
            issueCategory: payload.issueCategory,
            description: payload.description,
            status: 'Open',
            dateSubmitted: payload.issueDate || today,
            detailDateSubmitted: payload.issueDate || today,
            submittedOrder: Math.floor(Date.now() / 1000),
            reportedBy: actorName,
            department: user?.department || undefined,
            evidenceFileName: payload.evidenceFileName,
            history: [
                {
                    id: `m-${tempId}-1`,
                    title: 'Request Submitted',
                    actor: actorName,
                    roleLabel:
                        activeRole === 'Department Officer'
                            ? 'dept. officer'
                            : 'staff',
                    date: payload.issueDate || today,
                    active: true,
                    dotColor: 'red',
                },
            ],
        };

        setMaintenanceRequests((prev) => [optimistic, ...prev]);

        const matchedAsset = resolveAssetByNameOrSerial(payload.affectedAsset);
        if (matchedAsset) {
            void itamApi
                .createMaintenanceRequest({
                    asset_id: matchedAsset.id,
                    title: `${payload.issueCategory}: ${payload.description.slice(0, 80)}`,
                    description: payload.description,
                    priority: 'medium',
                })
                .then((saved) => {
                    const deptMap = new Map(departments.map((d) => [d.id, d.name]));
                    const mapped = mapApiMaintenanceToUi(saved, deptMap);
                    setMaintenanceRequests((prev) =>
                        prev.map((r) => (r.id === tempId ? mapped : r)),
                    );
                })
                .catch((err) => {
                    console.error('Failed to submit maintenance request:', err);
                });
        }

        return optimistic;
    };

    /* --- View Maintenance Detail Actions --- */
    const openMaintenanceDetail = (request: MaintenanceRequest) => {
        setSelectedMaintenanceRequest(request);
    };

    const closeMaintenanceDetail = () => {
        setSelectedMaintenanceRequest(null);
    };

    const clearMaintenanceRequest = (requestId: number) => {
        const today = formatTodayShort();
        const actorName = user?.name || 'Department Officer';

        const applyClear = (req: MaintenanceRequest): MaintenanceRequest => ({
            ...req,
            clearedByDeptOfficer: true,
            history: [
                {
                    id: `m-${req.id}-clear-${Date.now()}`,
                    title: 'Request Reviewed - Cleared',
                    actor: actorName,
                    roleLabel: 'dept. officer',
                    date: today,
                    active: true,
                    dotColor: 'blue',
                },
                ...req.history.map((s) => ({
                    ...s,
                    active: false,
                    dotColor: 'hollow' as const,
                })),
            ],
        });

        setMaintenanceRequests((prev) =>
            prev.map((r) => (r.id === requestId ? applyClear(r) : r)),
        );
        setSelectedMaintenanceRequest((prev) =>
            prev && prev.id === requestId ? applyClear(prev) : prev,
        );
    };

    const addMaintenanceLog = (
        requestId: number,
        workPerformed: string,
        nextStatus: 'Open' | 'Pending' | 'Closed',
        postCondition?: AssetCondition,
    ) => {
        const today = formatTodayShort();
        const actorName = user?.name || 'IT Admin';

        const stepTitle =
            nextStatus === 'Closed'
                ? 'Maintenance Resolved'
                : nextStatus === 'Pending'
                  ? 'Maintenance in Progress'
                  : 'Request Reviewed - Approved';

        const dotColor =
            nextStatus === 'Closed'
                ? ('dark' as const)
                : nextStatus === 'Pending'
                  ? ('red' as const)
                  : ('blue' as const);

        let affectedAssetName = '';

        const applyLog = (req: MaintenanceRequest): MaintenanceRequest => {
            affectedAssetName = req.affectedAsset;
            const newLog = {
                id: `log-${req.id}-${Date.now()}`,
                workPerformed: workPerformed.trim(),
                loggedBy: actorName,
                date: today,
                statusAfter: nextStatus,
                postCondition,
            };
            return {
                ...req,
                status: nextStatus,
                logs: [newLog, ...(req.logs || [])],
                history: [
                    {
                        id: `m-${req.id}-log-${Date.now()}`,
                        title: stepTitle,
                        actor: actorName,
                        roleLabel: 'admin',
                        date: today,
                        active: true,
                        dotColor,
                    },
                    ...req.history.map((s) => ({
                        ...s,
                        active: false,
                        dotColor: 'hollow' as const,
                    })),
                ],
            };
        };

        setMaintenanceRequests((prev) =>
            prev.map((r) => (r.id === requestId ? applyLog(r) : r)),
        );
        setSelectedMaintenanceRequest((prev) =>
            prev && prev.id === requestId ? applyLog(prev) : prev,
        );

        if (nextStatus === 'Closed' && affectedAssetName) {
            setAdminAssets((prev) =>
                prev.map((a) =>
                    a.name === affectedAssetName
                        ? {
                              ...a,
                              status: a.assignedTo ? 'In Use' : 'Unassigned',
                              condition: postCondition || a.condition,
                              lastUpdated: today,
                          }
                        : a,
                ),
            );
        }

        const backendStatus = mapUiMaintenanceStatusToBackend(nextStatus);
        void itamApi
            .createMaintenanceLog(requestId, {
                activity_type: stepTitle,
                description: workPerformed.trim(),
                request_status: backendStatus,
            })
            .then(() => {
                if (postCondition) {
                    return itamApi.updateMaintenanceRequest(requestId, {
                        status: backendStatus,
                        asset_condition: mapUiConditionToBackend(postCondition),
                    });
                }
                return undefined;
            })
            .then(() => refreshWorkspace())
            .catch((err) => {
                console.error('Failed to save maintenance log:', err);
            });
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
        const tempId = Date.now();
        const today = formatTodayShort();
        const reporter = user?.name || 'Staff Member';
        const optimistic: MissingAssetReport = {
            id: tempId,
            reportId: `MAR-${String(tempId).slice(-5)}`,
            assetName: payload.assetName,
            incidentType: payload.incidentType,
            lastKnownLocation: payload.lastKnownLocation,
            lastSeenDate: payload.lastSeenDate,
            description: payload.description,
            evidenceFileName: payload.evidenceFileName,
            dateReported: today,
            reportedBy: reporter,
            department: user?.department || 'Air Peace',
            status: 'Open',
            history: [
                {
                    id: `mar-${tempId}-1`,
                    title: 'Incident Report Submitted',
                    actor: reporter,
                    roleLabel: 'staff',
                    date: today,
                    active: true,
                    dotColor: 'red',
                },
            ],
        };
        setMissingReports((prev) => [optimistic, ...prev]);

        const matchedAsset = resolveAssetByNameOrSerial(payload.assetName);
        if (matchedAsset) {
            void itamApi
                .createMissingReport({
                    asset_id: matchedAsset.id,
                    incident_type: mapUiIncidentTypeToBackend(payload.incidentType),
                    last_known_location: payload.lastKnownLocation,
                    last_seen_date: normalizeDateForApi(payload.lastSeenDate),
                    description: payload.description,
                    declaration_confirmed: true,
                })
                .then((saved) => {
                    const mapped = mapApiMissingReportToUi(saved);
                    setMissingReports((prev) =>
                        prev.map((r) => (r.id === tempId ? mapped : r)),
                    );
                })
                .catch((err) => {
                    console.error('Failed to submit missing asset report:', err);
                });
        }

        return optimistic;
    };

    const openAdminMissingReports = (
        initial: MissingAssetReport | null = null,
    ) => {
        setSelectedMissingReport(initial);
        setAdminMissingReportsOpen(true);
    };

    const closeAdminMissingReports = () => {
        setAdminMissingReportsOpen(false);
        setSelectedMissingReport(null);
    };

    const selectMissingReport = (report: MissingAssetReport | null) => {
        setSelectedMissingReport(report);
    };

    const updateMissingReportStatus = (
        id: number,
        nextStatus: MissingReportStatus,
        note?: string,
    ) => {
        const today = formatTodayShort();
        const actor = user?.name || 'IT Admin';
        const title =
            nextStatus === 'Resolved'
                ? note?.trim()
                    ? `Investigation Resolved — ${note.trim()}`
                    : 'Investigation Resolved'
                : note?.trim()
                  ? `Marked Under Investigation — ${note.trim()}`
                  : 'Marked Under Investigation';

        const dotColor =
            nextStatus === 'Resolved' ? ('dark' as const) : ('blue' as const);

        const applyUpdate = (rep: MissingAssetReport): MissingAssetReport => ({
            ...rep,
            status: nextStatus,
            history: [
                {
                    id: `mar-${rep.id}-${Date.now()}`,
                    title,
                    actor,
                    roleLabel: 'admin',
                    date: today,
                    active: true,
                    dotColor,
                },
                ...(rep.history || []).map((s) => ({
                    ...s,
                    active: false,
                    dotColor: 'hollow' as const,
                })),
            ],
        });

        setMissingReports((prev) =>
            prev.map((r) => (r.id === id ? applyUpdate(r) : r)),
        );
        setSelectedMissingReport((prev) =>
            prev && prev.id === id ? applyUpdate(prev) : prev,
        );

        void itamApi
            .updateMissingReport(id, {
                status: mapUiMissingStatusToBackend(nextStatus),
                resolution_notes: note?.trim() || null,
            })
            .then((saved) => {
                const mapped = mapApiMissingReportToUi(saved);
                setMissingReports((prev) =>
                    prev.map((r) => (r.id === id ? mapped : r)),
                );
                setSelectedMissingReport((prev) =>
                    prev && prev.id === id ? mapped : prev,
                );
            })
            .catch((err) => {
                console.error('Failed to update missing report status:', err);
            });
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
        const tempId = Date.now();
        const today = formatTodayShort();
        const isReplacement = payload.requestType === 'Replacement';
        const matchedStaffAsset = staffAssets.find(
            (a) => a.name === payload.assetToReplace,
        );

        const category: AssetCategory = isReplacement
            ? matchedStaffAsset?.category || 'Laptop'
            : payload.category || 'Desktop';

        const specText = isReplacement
            ? payload.replacementSpecification ||
              `${payload.assetToReplace || 'Asset'} Replacement`
            : payload.specification || `New ${category}`;

        const created: StaffAssetRequest = {
            id: tempId,
            requestId: `AR-${String(tempId).slice(-5)}`,
            requestType: payload.requestType,
            assetName:
                specText.length > 36 ? `${specText.slice(0, 36)}…` : specText,
            category,
            status: 'Pending',
            dateSubmitted: today,
            detailDateSubmitted: today,
            submittedOrder: Math.floor(Date.now() / 1000),
            requesterName: user?.name || 'Staff Member',
            requesterDepartment: user?.department || 'Air Peace',
            specification: specText,
            justification:
                payload.justification ||
                payload.reasonForReplacement ||
                'Operational requirement',
            requestReason: payload.requestReason || payload.reasonForReplacement,
            replacementFor: payload.assetToReplace,
            reasonForReplacement: payload.reasonForReplacement,
            thumbnailUrl: getCategoryImageSvg(category),
            history: [
                {
                    id: `ar-${tempId}-1`,
                    title: 'Request Submitted',
                    actor: user?.name || 'Staff Member',
                    roleLabel: 'staff',
                    date: today,
                    active: true,
                    dotColor: 'blue',
                },
            ],
        };

        setStaffAssetRequests((prev) => [created, ...prev]);

        const matchedAsset = isReplacement
            ? resolveAssetByNameOrSerial(payload.assetToReplace || '')
            : null;

        void itamApi
            .createAssetRequest({
                request_type: isReplacement ? 'replacement' : 'new_asset',
                category_id: resolveBackendCategoryId(category, categories),
                asset_id: matchedAsset?.id ?? null,
                specification: specText,
                request_reason:
                    payload.requestReason || payload.reasonForReplacement || null,
                justification:
                    payload.justification ||
                    payload.reasonForReplacement ||
                    'Operational IT asset requirement.',
            })
            .then((saved) => {
                const mapped = mapApiAssetRequestToUi(saved);
                setStaffAssetRequests((prev) =>
                    prev.map((r) => (r.id === tempId ? mapped : r)),
                );
            })
            .catch((err) => {
                console.error('Failed to submit asset request:', err);
            });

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

    /* --- Admin IT Assets Actions --- */
    const openAddAsset = () => {
        setEditingAsset(null);
        setSelectedAdminAsset(null);
        setAddAssetOpen(true);
    };

    const openEditAsset = (asset: Asset) => {
        setSelectedAdminAsset(null);
        setEditingAsset(asset);
        setAddAssetOpen(true);
    };

    const closeAddAsset = () => {
        setAddAssetOpen(false);
        setEditingAsset(null);
    };

    const addAsset = (payload: NewAssetPayload): Asset => {
        const tempId = Date.now();
        const tag = `APL-NEW-${String(tempId).slice(-4)}`;
        const created: Asset = {
            id: tempId,
            assetId: tag,
            serialNo: payload.serialNo.trim(),
            name: payload.name.trim(),
            category: payload.category,
            status: payload.status === 'In Use' ? 'Unassigned' : payload.status,
            assignedTo: null,
            department: payload.department,
            location: payload.location.trim(),
            lastUpdated: formatTodayShort(),
            updatedAtOrder: Math.floor(Date.now() / 1000),
            warranty: payload.warranty,
            warrantyExpiry: payload.warrantyExpiry || 'Mar 19, 2028',
            condition: payload.condition,
            imageUrl: payload.imageUrl || getCategoryImageSvg(payload.category),
        };
        setAdminAssets((prev) => [created, ...prev]);

        const backendStatus = mapUiStatusToBackend(payload.status);
        void itamApi
            .createAsset({
                category_id: resolveBackendCategoryId(payload.category, categories),
                department_id: resolveDepartmentId(payload.department),
                asset_tag: tag,
                name: payload.name.trim(),
                serial_number: payload.serialNo.trim() || null,
                condition: mapUiConditionToBackend(payload.condition),
                status: backendStatus === 'assigned' ? 'available' : backendStatus,
                location: payload.location.trim() || null,
            })
            .then((saved) => {
                const mapped = mapApiAssetToUi(saved);
                setAdminAssets((prev) =>
                    prev.map((a) => (a.id === tempId ? mapped : a)),
                );
            })
            .catch((err) => {
                console.error('Failed to create asset:', err);
            });

        return created;
    };

    const updateAsset = (id: number, payload: NewAssetPayload): Asset | null => {
        let updatedRecord: Asset | null = null;
        setAdminAssets((prev) =>
            prev.map((item) => {
                if (item.id !== id) return item;
                updatedRecord = {
                    ...item,
                    name: payload.name.trim(),
                    serialNo: payload.serialNo.trim(),
                    category: payload.category,
                    status: payload.status,
                    condition: payload.condition,
                    department: payload.department,
                    location: payload.location.trim(),
                    warranty: payload.warranty,
                    warrantyExpiry: payload.warrantyExpiry || item.warrantyExpiry,
                    imageUrl: payload.imageUrl || item.imageUrl,
                    lastUpdated: formatTodayShort(),
                };
                return updatedRecord;
            }),
        );
        if (updatedRecord && selectedAdminAsset?.id === id) {
            setSelectedAdminAsset(updatedRecord);
        }

        void itamApi
            .updateAsset(id, {
                category_id: resolveBackendCategoryId(payload.category, categories),
                department_id: resolveDepartmentId(payload.department),
                name: payload.name.trim(),
                serial_number: payload.serialNo.trim() || null,
                condition: mapUiConditionToBackend(payload.condition),
                location: payload.location.trim() || null,
            })
            .then((saved) => {
                const mapped = mapApiAssetToUi(saved);
                setAdminAssets((prev) =>
                    prev.map((a) => (a.id === id ? mapped : a)),
                );
                setSelectedAdminAsset((prev) =>
                    prev && prev.id === id ? mapped : prev,
                );
            })
            .catch((err) => {
                console.error('Failed to update asset:', err);
            });

        return updatedRecord;
    };

    const importAssets = (records: NewAssetPayload[]): Asset[] => {
        const now = Date.now();
        const createdList: Asset[] = records.map((payload, idx) => {
            const tag = `APL-IMP-${String(now + idx).slice(-5)}`;
            return {
                id: now + idx + 1,
                assetId: tag,
                serialNo: payload.serialNo.trim(),
                name: payload.name.trim(),
                category: payload.category,
                status: 'Unassigned',
                assignedTo: null,
                department: payload.department,
                location: payload.location.trim() || 'Lagos HQ — Ikeja',
                lastUpdated: formatTodayShort(),
                updatedAtOrder: Math.floor(Date.now() / 1000) + idx,
                warranty: payload.warranty,
                warrantyExpiry: payload.warrantyExpiry || 'Dec 31, 2027',
                condition: payload.condition,
                imageUrl: getCategoryImageSvg(payload.category),
            };
        });
        setAdminAssets((prev) => [...createdList, ...prev]);

        void Promise.allSettled(
            records.map((payload, idx) =>
                itamApi.createAsset({
                    category_id: resolveBackendCategoryId(
                        payload.category,
                        categories,
                    ),
                    department_id: resolveDepartmentId(payload.department),
                    asset_tag: createdList[idx].assetId,
                    name: payload.name.trim(),
                    serial_number: payload.serialNo.trim() || null,
                    condition: mapUiConditionToBackend(payload.condition),
                    status: 'available',
                    location: payload.location.trim() || 'Lagos HQ — Ikeja',
                }),
            ),
        ).then(() => refreshWorkspace());

        return createdList;
    };

    const retireAsset = (id: number) => {
        setAdminAssets((prev) =>
            prev.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          status: 'EOL',
                          lastUpdated: formatTodayShort(),
                      }
                    : item,
            ),
        );
        setSelectedAdminAsset((prev) =>
            prev && prev.id === id
                ? { ...prev, status: 'EOL', lastUpdated: formatTodayShort() }
                : prev,
        );

        void itamApi
            .updateAsset(id, { status: 'retired' })
            .then(() => refreshWorkspace())
            .catch((err) => {
                console.error('Failed to retire asset:', err);
            });
    };

    const openImportAssets = () => {
        setImportAssetsOpen(true);
    };

    const closeImportAssets = () => {
        setImportAssetsOpen(false);
    };

    const openAdminAssetDetail = (asset: Asset) => {
        setSelectedAdminAsset(asset);
    };

    const closeAdminAssetDetail = () => {
        setSelectedAdminAsset(null);
    };

    /* --- Admin Assignments Actions --- */
    const openNewAssignment = (options?: OpenNewAssignmentOptions) => {
        setSelectedAdminAsset(null);
        setSelectedAssignment(null);
        setAdminAssetRequestsOpen(false);
        setSelectedAdminAssetRequest(null);
        setNewAssignmentPreselect(options ?? null);
        setNewAssignmentOpen(true);
    };

    const closeNewAssignment = () => {
        setNewAssignmentOpen(false);
        setNewAssignmentPreselect(null);
    };

    const addAssignment = (
        payload: NewAssignmentPayload,
    ): AssignmentRecord => {
        const tempId = Date.now();
        const assignCode = `AS${String(tempId).slice(-6)}`;
        const matchedAsset = adminAssets.find(
            (a) =>
                (payload.assetId && a.id === payload.assetId) ||
                a.serialNo === payload.serialNo ||
                a.name === payload.assetName,
        );
        const assignerName = user?.name || 'IT Admin';

        const created: AssignmentRecord = {
            id: tempId,
            assignId: assignCode,
            assetId: matchedAsset?.assetId,
            category: matchedAsset?.category,
            serialNo: payload.serialNo,
            assetName: payload.assetName,
            assignedTo: payload.assignedTo,
            department: payload.department,
            location: payload.location,
            assignDate: formatTodayShort(),
            assignOrder: Math.floor(Date.now() / 1000),
            assignedBy: {
                name: assignerName,
                initials: computeInitials(assignerName),
                avatarColor: pickAvatarColor(user?.id || 1),
            },
            status: 'Active',
        };
        setAssignments((prev) => [created, ...prev]);

        if (matchedAsset) {
            setAdminAssets((prev) =>
                prev.map((a) =>
                    a.id === matchedAsset.id
                        ? {
                              ...a,
                              status: 'In Use',
                              assignedTo: payload.assignedTo,
                              department: payload.department,
                              location: payload.location,
                              lastUpdated: formatTodayShort(),
                          }
                        : a,
                ),
            );
        }

        const matchedUser =
            (payload.userId
                ? employees.find((e) => e.id === payload.userId)
                : null) ||
            employees.find(
                (e) =>
                    e.name.toLowerCase() ===
                    payload.assignedTo.name.toLowerCase(),
            ) ||
            employees.find(
                (e) =>
                    e.is_active &&
                    e.department?.name.toLowerCase() ===
                        payload.department.toLowerCase(),
            );

        if (matchedAsset && matchedUser) {
            void itamApi
                .createAssignment({
                    asset_id: matchedAsset.id,
                    user_id: matchedUser.id,
                    department_id: resolveDepartmentId(payload.department),
                    notes: `Assigned via ITAM portal (${payload.location}).`,
                })
                .then(() => refreshWorkspace())
                .catch((err) => {
                    console.error('Failed to create assignment:', err);
                });
        }

        return created;
    };

    const openAssignmentDetail = (assignment: AssignmentRecord) => {
        setSelectedAssignment(assignment);
    };

    const closeAssignmentDetail = () => {
        setSelectedAssignment(null);
    };

    const returnAssignment = (
        assignId: string,
        returnCondition: AssetCondition,
        postReturnStatus: 'Unassigned' | 'Maintenance',
        returnNotes?: string,
    ) => {
        const today = formatTodayShort();
        let targetDbId: number | null = null;
        let targetSerial = '';
        let targetName = '';

        setAssignments((prev) =>
            prev.map((record) => {
                if (record.assignId !== assignId) return record;
                targetDbId = record.id;
                targetSerial = record.serialNo;
                targetName = record.assetName;
                return {
                    ...record,
                    status: 'Returned',
                    returnDate: today,
                    returnCondition,
                    returnNotes: returnNotes?.trim() || undefined,
                };
            }),
        );

        setSelectedAssignment((prev) =>
            prev && prev.assignId === assignId
                ? {
                      ...prev,
                      status: 'Returned',
                      returnDate: today,
                      returnCondition,
                      returnNotes: returnNotes?.trim() || undefined,
                  }
                : prev,
        );

        if (targetSerial || targetName) {
            setAdminAssets((prev) =>
                prev.map((asset) => {
                    if (
                        asset.serialNo !== targetSerial &&
                        asset.name !== targetName
                    ) {
                        return asset;
                    }
                    return {
                        ...asset,
                        status: postReturnStatus,
                        condition: returnCondition,
                        assignedTo: null,
                        lastUpdated: today,
                    };
                }),
            );
        }

        if (targetDbId !== null) {
            void itamApi
                .returnAssignment(targetDbId, {
                    condition: mapUiConditionToBackend(returnCondition),
                    status:
                        postReturnStatus === 'Maintenance'
                            ? 'under_maintenance'
                            : 'available',
                    notes: returnNotes?.trim() || null,
                })
                .then(() => refreshWorkspace())
                .catch((err) => {
                    console.error('Failed to return assignment:', err);
                });
        }
    };

    /* --- Admin / Officer Asset Requests Review Actions --- */
    const openAdminAssetRequests = (
        initialDetailRequest: StaffAssetRequest | null = null,
    ) => {
        setSelectedAdminAssetRequest(initialDetailRequest);
        setAdminAssetRequestsOpen(true);
    };

    const closeAdminAssetRequests = () => {
        setAdminAssetRequestsOpen(false);
        setSelectedAdminAssetRequest(null);
    };

    const selectAdminAssetRequest = (request: StaffAssetRequest | null) => {
        setSelectedAdminAssetRequest(request);
    };

    const reviewAssetRequest = (
        requestId: number,
        decision: AssetRequestReviewDecision,
        comment?: string,
    ) => {
        const today = formatTodayShort();
        const actorName = user?.name || 'IT Admin';
        const roleLabel =
            activeRole === 'Department Officer' ? 'dept. officer' : 'admin';

        const stepConfig: Record<
            AssetRequestReviewDecision,
            {
                title: string;
                dotColor: 'blue' | 'red' | 'dark';
                nextStatus: 'Pending' | 'Closed';
                adminDecision: 'Pending' | 'Approved' | 'Rejected' | 'Resolved';
                backendStatus: 'under_review' | 'approved' | 'rejected' | 'fulfilled';
            }
        > = {
            cleared: {
                title: 'Request Reviewed - Cleared',
                dotColor: 'blue',
                nextStatus: 'Pending',
                adminDecision: 'Pending',
                backendStatus: 'under_review',
            },
            approved: {
                title: 'Request Reviewed - Approved',
                dotColor: 'blue',
                nextStatus: 'Pending',
                adminDecision: 'Approved',
                backendStatus: 'approved',
            },
            rejected: {
                title: 'Request Reviewed - Rejected',
                dotColor: 'red',
                nextStatus: 'Closed',
                adminDecision: 'Rejected',
                backendStatus: 'rejected',
            },
            resolved: {
                title: 'Request Resolved',
                dotColor: 'dark',
                nextStatus: 'Closed',
                adminDecision: 'Resolved',
                backendStatus: 'fulfilled',
            },
        };

        const cfg = stepConfig[decision];

        const applyUpdate = (req: StaffAssetRequest): StaffAssetRequest => {
            const newStep = {
                id: `ar-${req.id}-${Date.now()}`,
                title: cfg.title,
                actor: actorName,
                roleLabel,
                date: today,
                active: true,
                dotColor: cfg.dotColor,
            };
            const prevHistory = req.history.map((step) => ({
                ...step,
                active: false,
                dotColor: 'hollow' as const,
            }));
            return {
                ...req,
                status: cfg.nextStatus,
                clearedByDeptOfficer:
                    decision === 'cleared' ? true : req.clearedByDeptOfficer,
                adminDecision:
                    decision === 'cleared'
                        ? req.adminDecision || 'Pending'
                        : cfg.adminDecision,
                reviewComment: comment?.trim() || req.reviewComment,
                history: [newStep, ...prevHistory],
            };
        };

        setStaffAssetRequests((prev) =>
            prev.map((req) => (req.id === requestId ? applyUpdate(req) : req)),
        );
        setSelectedAdminAssetRequest((prev) =>
            prev && prev.id === requestId ? applyUpdate(prev) : prev,
        );

        if (user?.role === 'Admin') {
            void itamApi
                .updateAssetRequest(requestId, {
                    status: cfg.backendStatus,
                    review_notes: comment?.trim() || null,
                })
                .then((saved) => {
                    const mapped = mapApiAssetRequestToUi(saved);
                    setStaffAssetRequests((prev) =>
                        prev.map((req) => (req.id === requestId ? mapped : req)),
                    );
                    setSelectedAdminAssetRequest((prev) =>
                        prev && prev.id === requestId ? mapped : prev,
                    );
                })
                .catch((err) => {
                    console.error('Failed to review asset request:', err);
                });
        }
    };

    return (
        <StaffWorkspaceContext.Provider
            value={{
                activeRole,
                officerDepartment,
                workspaceLoading,
                workspaceError,
                refreshWorkspace,
                departments,
                employees,
                categories,
                roles,
                staffAssets,
                maintenanceRequests,
                addMaintenanceRequest,
                reportFaultOpen,
                reportFaultPreselectedAsset,
                openReportFault,
                closeReportFault,
                selectedMaintenanceRequest,
                openMaintenanceDetail,
                closeMaintenanceDetail,
                clearMaintenanceRequest,
                addMaintenanceLog,
                selectedStaffAsset,
                openStaffAssetDetail,
                closeStaffAssetDetail,
                missingReports,
                reportMissingOpen,
                reportMissingPreselectedAsset,
                openReportMissing,
                closeReportMissing,
                addMissingAssetReport,
                adminMissingReportsOpen,
                selectedMissingReport,
                openAdminMissingReports,
                closeAdminMissingReports,
                selectMissingReport,
                updateMissingReportStatus,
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
                adminAssets,
                addAssetOpen,
                editingAsset,
                openAddAsset,
                openEditAsset,
                closeAddAsset,
                addAsset,
                updateAsset,
                importAssets,
                retireAsset,
                importAssetsOpen,
                openImportAssets,
                closeImportAssets,
                selectedAdminAsset,
                openAdminAssetDetail,
                closeAdminAssetDetail,
                assignments,
                newAssignmentOpen,
                newAssignmentPreselect,
                openNewAssignment,
                closeNewAssignment,
                addAssignment,
                selectedAssignment,
                openAssignmentDetail,
                closeAssignmentDetail,
                returnAssignment,
                adminAssetRequestsOpen,
                selectedAdminAssetRequest,
                openAdminAssetRequests,
                closeAdminAssetRequests,
                selectAdminAssetRequest,
                reviewAssetRequest,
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
