import axios from './axios';
import { createProductSvg } from '../data/mockAssets';
import type {
    Asset,
    AssetAssignee,
    AssetCategory,
    AssetCondition,
    AssetRequestStatus,
    AssetRequestType,
    AssetStatus,
    AssignmentRecord,
    IncidentType,
    IssueCategory,
    MaintenanceLog,
    MaintenanceRequest,
    MaintenanceRequestStatus,
    MissingAssetReport,
    MissingReportStatus,
    RequestTimelineStep,
    StaffAsset,
    StaffAssetRequest,
    WarrantyState,
} from '../types/asset';
import type {
    OrganizationDepartment,
    OrganizationEmployee,
} from '../data/mockOrganization';

/* -------------------------------------------------------------------------- */
/* Backend API DTO Interfaces                                                 */
/* -------------------------------------------------------------------------- */

export interface ApiRole {
    id: number;
    name: 'Admin' | 'Department Officer' | 'Staff';
    description?: string | null;
    users_count?: number;
}

export interface ApiDepartment {
    id: number;
    name: string;
    code: string;
    description?: string | null;
    users_count?: number;
    assets_count?: number;
    assignments_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface ApiAssetCategory {
    id: number;
    name: string;
    description?: string | null;
    assets_count?: number;
}

export interface ApiUser {
    id: number;
    name: string;
    email: string;
    employee_number: string | null;
    is_active: boolean;
    role_id?: number | null;
    department_id?: number | null;
    role?: { id: number; name: 'Admin' | 'Department Officer' | 'Staff' } | null;
    department?: { id: number; name: string; code: string } | null;
    created_at?: string;
    updated_at?: string;
}

export interface ApiAssetAssignment {
    id: number;
    asset_id: number;
    user_id: number;
    assigned_by: number;
    department_id: number | null;
    assigned_at: string;
    returned_at: string | null;
    notes: string | null;
    asset?: {
        id: number;
        category_id?: number;
        department_id?: number | null;
        asset_tag: string;
        name: string;
        serial_number: string | null;
        status: string;
        condition: string;
        location?: string | null;
        category?: { id: number; name: string } | null;
    } | null;
    user?: {
        id: number;
        name: string;
        email: string;
        employee_number?: string | null;
        department_id?: number | null;
    } | null;
    assigned_by_user?: { id: number; name: string; email?: string } | null;
    assignedBy?: { id: number; name: string; email?: string } | null;
    department?: { id: number; name: string; code: string } | null;
}

export interface ApiAsset {
    id: number;
    category_id: number;
    department_id: number | null;
    asset_tag: string;
    name: string;
    manufacturer: string | null;
    brand: string | null;
    model: string | null;
    serial_number: string | null;
    condition: 'new' | 'good' | 'fair' | 'damaged' | 'poor';
    status: 'available' | 'assigned' | 'under_maintenance' | 'retired' | 'disposed';
    location: string | null;
    description: string | null;
    created_at: string;
    updated_at: string;
    category?: { id: number; name: string } | null;
    department?: { id: number; name: string; code: string } | null;
    active_assignment?: ApiAssetAssignment | null;
    activeAssignment?: ApiAssetAssignment | null;
}

export interface ApiMaintenanceLog {
    id: number;
    maintenance_request_id: number;
    recorded_by: number;
    activity_type: string;
    description: string;
    performed_at: string;
    recorded_by_user?: { id: number; name: string; email?: string } | null;
    recordedBy?: { id: number; name: string; email?: string } | null;
}

export interface ApiMaintenanceRequest {
    id: number;
    asset_id: number;
    reported_by: number;
    handled_by: number | null;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    status: 'pending' | 'in_progress' | 'resolved' | 'rejected' | 'closed';
    reported_at: string;
    resolved_at: string | null;
    asset?: {
        id: number;
        category_id?: number;
        department_id?: number | null;
        asset_tag: string;
        name: string;
        serial_number: string | null;
        status: string;
        condition: string;
        category?: { id: number; name: string } | null;
        department?: { id: number; name: string; code: string } | null;
    } | null;
    reporter?: { id: number; name: string; email: string; employee_number?: string | null } | null;
    handler?: { id: number; name: string; email?: string } | null;
    logs?: ApiMaintenanceLog[];
}

export interface ApiAssetRequest {
    id: number;
    request_code: string;
    requested_by: number;
    department_id: number | null;
    request_type: 'new_asset' | 'replacement';
    category_id: number | null;
    asset_id: number | null;
    specification: string;
    request_reason: string | null;
    justification: string;
    evidence_path: string | null;
    status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'fulfilled' | 'closed';
    reviewed_by: number | null;
    review_notes: string | null;
    requested_at: string;
    reviewed_at: string | null;
    requester?: { id: number; name: string; email: string; employee_number?: string | null } | null;
    department?: { id: number; name: string; code: string } | null;
    category?: { id: number; name: string } | null;
    asset?: { id: number; asset_tag: string; name: string; serial_number: string | null } | null;
    reviewer?: { id: number; name: string; email?: string } | null;
}

export interface ApiMissingAssetReport {
    id: number;
    report_code: string;
    asset_id: number;
    reported_by: number;
    department_id: number | null;
    handled_by: number | null;
    incident_type: 'misplaced' | 'lost' | 'suspected_theft' | 'unaccounted_for' | 'other';
    last_known_location: string;
    last_seen_date: string;
    description: string;
    evidence_path: string | null;
    declaration_confirmed: boolean;
    status: 'reported' | 'under_investigation' | 'recovered' | 'confirmed_lost' | 'closed';
    resolution_notes: string | null;
    reported_at: string;
    resolved_at: string | null;
    asset?: { id: number; asset_tag: string; name: string; serial_number: string | null } | null;
    reporter?: { id: number; name: string; email: string; employee_number?: string | null } | null;
    department?: { id: number; name: string; code: string } | null;
    handler?: { id: number; name: string; email?: string } | null;
}

/* -------------------------------------------------------------------------- */
/* Formatting & Avatar Helpers                                                */
/* -------------------------------------------------------------------------- */

const AVATAR_PALETTE = [
    '#0088CC',
    '#0f766e',
    '#2563eb',
    '#f58220',
    '#e11d74',
    '#15803d',
    '#7c3aed',
    '#0e7490',
];

export function computeInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function pickAvatarColor(seed: string | number): string {
    const str = String(seed);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export function formatShortDate(iso?: string | null): string {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function toEpochOrder(iso?: string | null): number {
    if (!iso) return 0;
    const t = new Date(iso).getTime();
    return Number.isNaN(t) ? 0 : Math.floor(t / 1000);
}

/* -------------------------------------------------------------------------- */
/* Enum & Category Mappers                                                    */
/* -------------------------------------------------------------------------- */

export function mapBackendStatusToUi(status: string): AssetStatus {
    switch (status) {
        case 'assigned':
            return 'In Use';
        case 'available':
            return 'Unassigned';
        case 'under_maintenance':
            return 'Maintenance';
        case 'retired':
        case 'disposed':
            return 'EOL';
        default:
            return 'Unassigned';
    }
}

export function mapUiStatusToBackend(
    status: AssetStatus,
): 'available' | 'assigned' | 'under_maintenance' | 'retired' | 'disposed' {
    switch (status) {
        case 'In Use':
            return 'assigned';
        case 'Unassigned':
        case 'In Transit':
            return 'available';
        case 'Maintenance':
            return 'under_maintenance';
        case 'EOL':
            return 'retired';
        default:
            return 'available';
    }
}

export function mapBackendConditionToUi(condition: string): AssetCondition {
    switch (condition) {
        case 'new':
            return 'Excellent';
        case 'good':
        case 'fair':
            return 'Good';
        case 'poor':
            return 'Bad';
        case 'damaged':
            return 'Damaged';
        default:
            return 'Good';
    }
}

export function mapUiConditionToBackend(
    condition: AssetCondition,
): 'new' | 'good' | 'fair' | 'damaged' | 'poor' {
    switch (condition) {
        case 'Excellent':
            return 'new';
        case 'Good':
            return 'good';
        case 'Bad':
            return 'poor';
        case 'Damaged':
            return 'damaged';
        default:
            return 'good';
    }
}

export function mapBackendCategoryToUi(
    categoryName?: string | null,
    assetName?: string | null,
): AssetCategory {
    const cat = (categoryName || '').toLowerCase();
    const name = (assetName || '').toLowerCase();

    if (cat.includes('laptop')) return 'Laptop';
    if (cat.includes('desktop') || cat.includes('server')) return 'Desktop';
    if (cat.includes('monitor')) return 'Monitor';
    if (cat.includes('printer') || cat.includes('scanner')) {
        return name.includes('scanner') ? 'Scanner' : 'Printer';
    }
    if (cat.includes('network')) {
        if (name.includes('router') || name.includes('firewall') || name.includes('ap')) {
            return 'Router';
        }
        return 'Switch';
    }
    if (cat.includes('mobile')) {
        return name.includes('scanner') ? 'Scanner' : 'Tablet';
    }
    if (cat.includes('storage')) return 'Desktop';
    if (cat.includes('accessor')) {
        if (name.includes('ups')) return 'UPS';
        if (name.includes('mouse')) return 'Mouse';
        return 'Keyboard';
    }
    if (name.includes('ipad') || name.includes('tablet')) return 'Tablet';
    if (name.includes('monitor')) return 'Monitor';
    if (name.includes('printer')) return 'Printer';
    if (name.includes('radio')) return 'Radio';
    return 'Laptop';
}

export function resolveBackendCategoryId(
    uiCategory: AssetCategory,
    categories: ApiAssetCategory[],
): number {
    const findByKeyword = (keywords: string[]): number | undefined => {
        for (const kw of keywords) {
            const match = categories.find((c) =>
                c.name.toLowerCase().includes(kw),
            );
            if (match) return match.id;
        }
        return undefined;
    };

    const map: Record<AssetCategory, string[]> = {
        Laptop: ['laptop'],
        Desktop: ['desktop', 'server'],
        Monitor: ['monitor'],
        Tablet: ['mobile'],
        Printer: ['printer'],
        Scanner: ['printer', 'scanner'],
        Router: ['network'],
        Switch: ['network'],
        UPS: ['accessor', 'storage'],
        Keyboard: ['accessor'],
        Mouse: ['accessor'],
        Projector: ['accessor', 'monitor'],
        Radio: ['mobile', 'network'],
    };

    return findByKeyword(map[uiCategory] || ['laptop']) ?? categories[0]?.id ?? 1;
}

export function getCategoryImageSvg(category: AssetCategory): string {
    switch (category) {
        case 'Laptop':
            return createProductSvg('laptop-silver');
        case 'Tablet':
            return createProductSvg('tablet');
        case 'Monitor':
            return createProductSvg('monitor');
        case 'Router':
            return createProductSvg('router');
        case 'Keyboard':
            return createProductSvg('keyboard');
        case 'Desktop':
            return createProductSvg('desktop');
        case 'Printer':
            return createProductSvg('printer');
        case 'Projector':
            return createProductSvg('projector');
        case 'Switch':
            return createProductSvg('switch');
        case 'UPS':
            return createProductSvg('ups');
        case 'Scanner':
            return createProductSvg('scanner');
        case 'Mouse':
            return createProductSvg('mouse');
        case 'Radio':
            return createProductSvg('radio');
        default:
            return createProductSvg('laptop-silver');
    }
}

function deriveWarranty(status: string, id: number): { warranty: WarrantyState; expiry: string } {
    if (status === 'retired' || status === 'disposed') {
        return { warranty: 'Expired', expiry: 'Jan 15, 2025' };
    }
    if (id % 7 === 0) {
        return { warranty: 'Expiring', expiry: 'Jan 28, 2027' };
    }
    return { warranty: 'Active', expiry: 'Nov 30, 2028' };
}

function extractIssueCategory(title: string): IssueCategory {
    const lower = title.toLowerCase();
    if (lower.includes('network') || lower.includes('connectivity') || lower.includes('wi-fi')) {
        return 'Network/Connectivity';
    }
    if (lower.includes('power') || lower.includes('battery')) {
        return 'Power/Battery Problem';
    }
    if (lower.includes('hardware') || lower.includes('display') || lower.includes('printer')) {
        return 'Hardware Failure';
    }
    if (lower.includes('physical') || lower.includes('damage') || lower.includes('hinge')) {
        return 'Physical Damage';
    }
    if (lower.includes('software') || lower.includes('boot') || lower.includes('os')) {
        return 'Software Problem';
    }
    return 'Other';
}

export function mapBackendMaintenanceStatus(status: string): MaintenanceRequestStatus {
    switch (status) {
        case 'pending':
            return 'Open';
        case 'in_progress':
            return 'Pending';
        case 'resolved':
        case 'closed':
        case 'rejected':
            return 'Closed';
        default:
            return 'Open';
    }
}

export function mapUiMaintenanceStatusToBackend(
    status: MaintenanceRequestStatus,
): 'pending' | 'in_progress' | 'resolved' {
    switch (status) {
        case 'Open':
            return 'pending';
        case 'Pending':
            return 'in_progress';
        case 'Closed':
            return 'resolved';
    }
}

export function mapBackendIncidentTypeToUi(type: string): IncidentType {
    switch (type) {
        case 'suspected_theft':
            return 'Suspected theft';
        case 'lost':
            return 'Lost in transit';
        case 'misplaced':
            return 'Misplaced on premises';
        case 'unaccounted_for':
            return 'Unaccounted after shift';
        default:
            return 'Other';
    }
}

export function mapUiIncidentTypeToBackend(
    type: IncidentType,
): 'misplaced' | 'lost' | 'suspected_theft' | 'unaccounted_for' | 'other' {
    switch (type) {
        case 'Suspected theft':
            return 'suspected_theft';
        case 'Lost in transit':
            return 'lost';
        case 'Misplaced on premises':
            return 'misplaced';
        case 'Unaccounted after shift':
            return 'unaccounted_for';
        default:
            return 'other';
    }
}

export function mapBackendMissingStatusToUi(status: string): MissingReportStatus {
    switch (status) {
        case 'reported':
            return 'Open';
        case 'under_investigation':
            return 'Under Investigation';
        case 'recovered':
        case 'confirmed_lost':
        case 'closed':
            return 'Resolved';
        default:
            return 'Open';
    }
}

export function mapUiMissingStatusToBackend(
    status: MissingReportStatus,
): 'reported' | 'under_investigation' | 'recovered' {
    switch (status) {
        case 'Open':
            return 'reported';
        case 'Under Investigation':
            return 'under_investigation';
        case 'Resolved':
            return 'recovered';
    }
}

/* -------------------------------------------------------------------------- */
/* Entity Mappers (Backend DTO -> Frontend View Model)                        */
/* -------------------------------------------------------------------------- */

export function mapApiAssetToUi(api: ApiAsset): Asset {
    const category = mapBackendCategoryToUi(api.category?.name, api.name);
    const activeAssign = api.active_assignment ?? api.activeAssignment ?? null;
    const assignedUser = activeAssign?.user ?? null;

    let assignedTo: AssetAssignee | null = null;
    if (assignedUser) {
        assignedTo = {
            type: 'employee',
            name: assignedUser.name,
            initials: computeInitials(assignedUser.name),
            avatarColor: pickAvatarColor(assignedUser.id),
        };
    }

    const { warranty, expiry } = deriveWarranty(api.status, api.id);

    return {
        id: api.id,
        assetId: api.asset_tag,
        serialNo: api.serial_number || api.asset_tag,
        name: api.name,
        category,
        status: mapBackendStatusToUi(api.status),
        assignedTo,
        department: activeAssign?.department?.name || api.department?.name || undefined,
        location: api.location || 'Lagos HQ — Ikeja',
        lastUpdated: formatShortDate(api.updated_at),
        updatedAtOrder: toEpochOrder(api.updated_at),
        warranty,
        warrantyExpiry: expiry,
        condition: mapBackendConditionToUi(api.condition),
        imageUrl: getCategoryImageSvg(category),
    };
}

export function mapApiAssetToStaffAsset(api: ApiAsset): StaffAsset {
    const category = mapBackendCategoryToUi(api.category?.name, api.name);
    const activeAssign = api.active_assignment ?? api.activeAssignment ?? null;
    const assignedDateRaw = activeAssign?.assigned_at || api.updated_at;
    const { warranty, expiry } = deriveWarranty(api.status, api.id);

    return {
        id: api.id,
        assetId: api.asset_tag,
        serialNo: api.serial_number || api.asset_tag,
        name: api.name,
        category,
        status: mapBackendStatusToUi(api.status),
        assignedDate: formatShortDate(assignedDateRaw),
        assignedOrder: toEpochOrder(assignedDateRaw),
        condition: mapBackendConditionToUi(api.condition),
        location: api.location || 'Lagos HQ — Ikeja',
        detailDepartment: activeAssign?.department?.name || api.department?.name || 'Air Peace',
        detailLocationLine1: api.location || 'Lagos HQ — Ikeja',
        warrantyStatus: warranty,
        warrantyExpiry: expiry,
        imageUrl: getCategoryImageSvg(category),
    };
}

export function mapApiAssignmentToUi(api: ApiAssetAssignment): AssignmentRecord {
    const recipientName = api.user?.name || 'Unassigned';
    const assignerObj = api.assigned_by_user ?? api.assignedBy;
    const assignerName = assignerObj?.name || 'IT Admin';
    const category = mapBackendCategoryToUi(api.asset?.category?.name, api.asset?.name);

    return {
        id: api.id,
        assignId: `AS${String(100000 + api.id).slice(-6)}`,
        assetId: api.asset?.asset_tag,
        category,
        serialNo: api.asset?.serial_number || api.asset?.asset_tag || '—',
        assetName: api.asset?.name || `Asset #${api.asset_id}`,
        assignedTo: {
            type: 'employee',
            name: recipientName,
            initials: computeInitials(recipientName),
            avatarColor: pickAvatarColor(api.user_id),
        },
        department: api.department?.name || 'Unassigned',
        location: api.asset?.location || 'Lagos HQ — Ikeja',
        assignDate: formatShortDate(api.assigned_at),
        assignOrder: toEpochOrder(api.assigned_at),
        assignedBy: {
            name: assignerName,
            initials: computeInitials(assignerName),
            avatarColor: pickAvatarColor(api.assigned_by),
        },
        status: api.returned_at ? 'Returned' : 'Active',
        returnDate: api.returned_at ? formatShortDate(api.returned_at) : undefined,
        returnNotes: api.notes || undefined,
    };
}

export function mapApiMaintenanceToUi(
    api: ApiMaintenanceRequest,
    departmentMap?: Map<number, string>,
): MaintenanceRequest {
    const uiStatus = mapBackendMaintenanceStatus(api.status);
    const logs: MaintenanceLog[] = (api.logs || []).map((log) => {
        const recorder = log.recorded_by_user ?? log.recordedBy;
        return {
            id: `log-${log.id}`,
            workPerformed: `${log.activity_type}: ${log.description}`,
            loggedBy: recorder?.name || 'IT Admin',
            date: formatShortDate(log.performed_at),
            statusAfter: uiStatus,
        };
    });

    const history: RequestTimelineStep[] = [];
    if (api.status === 'resolved' || api.status === 'closed') {
        history.push({
            id: `mr-${api.id}-res`,
            title: 'Maintenance Resolved',
            actor: api.handler?.name || 'IT Admin',
            roleLabel: 'admin',
            date: formatShortDate(api.resolved_at || api.reported_at),
            active: true,
            dotColor: 'dark',
        });
    } else if (api.status === 'rejected') {
        history.push({
            id: `mr-${api.id}-rej`,
            title: 'Request Closed / Rejected',
            actor: api.handler?.name || 'IT Admin',
            roleLabel: 'admin',
            date: formatShortDate(api.resolved_at || api.reported_at),
            active: true,
            dotColor: 'red',
        });
    } else if (api.status === 'in_progress') {
        history.push({
            id: `mr-${api.id}-prog`,
            title: 'Maintenance in Progress',
            actor: api.handler?.name || 'IT Admin',
            roleLabel: 'admin',
            date: formatShortDate(logs[0]?.date || api.reported_at),
            active: true,
            dotColor: 'blue',
        });
    }

    history.push({
        id: `mr-${api.id}-sub`,
        title: 'Request Submitted',
        actor: api.reporter?.name || 'Staff Member',
        roleLabel: 'staff',
        date: formatShortDate(api.reported_at),
        active: history.length === 0,
        dotColor: history.length === 0 ? 'red' : 'hollow',
    });

    const deptId = api.asset?.department_id;
    const deptName =
        api.asset?.department?.name ||
        (deptId && departmentMap?.get(deptId)) ||
        undefined;

    return {
        id: api.id,
        requestId: `MR${String(10000 + api.id).slice(-5)}`,
        affectedAsset: api.asset?.name || `Asset #${api.asset_id}`,
        issueCategory: extractIssueCategory(api.title),
        description: api.description,
        status: uiStatus,
        dateSubmitted: formatShortDate(api.reported_at),
        detailDateSubmitted: formatShortDate(api.reported_at),
        submittedOrder: toEpochOrder(api.reported_at),
        reportedBy: api.reporter?.name || 'Staff Member',
        department: deptName,
        clearedByDeptOfficer: api.status !== 'pending',
        history,
        logs,
    };
}

export function mapApiAssetRequestToUi(api: ApiAssetRequest): StaffAssetRequest {
    const requestType: AssetRequestType =
        api.request_type === 'replacement' ? 'Replacement' : 'New Asset';
    const category = mapBackendCategoryToUi(api.category?.name, api.specification);

    const status: AssetRequestStatus =
        api.status === 'rejected' || api.status === 'fulfilled' || api.status === 'closed'
            ? 'Closed'
            : 'Pending';

    let adminDecision: 'Pending' | 'Approved' | 'Rejected' | 'Resolved' = 'Pending';
    if (api.status === 'approved') adminDecision = 'Approved';
    else if (api.status === 'rejected') adminDecision = 'Rejected';
    else if (api.status === 'fulfilled' || api.status === 'closed') adminDecision = 'Resolved';

    const history: RequestTimelineStep[] = [];
    if (api.status !== 'pending') {
        const titleMap: Record<string, string> = {
            under_review: 'Request Under Review',
            approved: 'Request Reviewed - Approved',
            rejected: 'Request Reviewed - Rejected',
            fulfilled: 'Request Resolved',
            closed: 'Request Closed',
        };
        const dotMap: Record<string, 'blue' | 'red' | 'dark'> = {
            under_review: 'blue',
            approved: 'blue',
            rejected: 'red',
            fulfilled: 'dark',
            closed: 'dark',
        };
        history.push({
            id: `ar-${api.id}-rev`,
            title: titleMap[api.status] || 'Request Reviewed',
            actor: api.reviewer?.name || 'IT Admin',
            roleLabel: 'admin',
            date: formatShortDate(api.reviewed_at || api.requested_at),
            active: true,
            dotColor: dotMap[api.status] || 'blue',
        });
    }

    history.push({
        id: `ar-${api.id}-sub`,
        title: 'Request Submitted',
        actor: api.requester?.name || 'Staff Member',
        roleLabel: 'staff',
        date: formatShortDate(api.requested_at),
        active: history.length === 0,
        dotColor: history.length === 0 ? 'blue' : 'hollow',
    });

    return {
        id: api.id,
        requestId: api.request_code,
        requestType,
        assetName:
            api.specification.length > 36
                ? `${api.specification.slice(0, 36)}…`
                : api.specification,
        category,
        status,
        dateSubmitted: formatShortDate(api.requested_at),
        detailDateSubmitted: formatShortDate(api.requested_at),
        submittedOrder: toEpochOrder(api.requested_at),
        requesterName: api.requester?.name || 'Staff Member',
        requesterDepartment: api.department?.name || 'Air Peace',
        clearedByDeptOfficer: api.status !== 'pending',
        adminDecision,
        reviewComment: api.review_notes || undefined,
        specification: api.specification,
        justification: api.justification,
        requestReason: api.request_reason || undefined,
        replacementFor: api.asset?.name || undefined,
        reasonForReplacement: requestType === 'Replacement' ? api.request_reason || undefined : undefined,
        thumbnailUrl: getCategoryImageSvg(category),
        history,
    };
}

export function mapApiMissingReportToUi(api: ApiMissingAssetReport): MissingAssetReport {
    const uiStatus = mapBackendMissingStatusToUi(api.status);
    const history: RequestTimelineStep[] = [];

    if (api.status !== 'reported') {
        const title =
            uiStatus === 'Resolved'
                ? api.resolution_notes
                    ? `Investigation Resolved — ${api.resolution_notes}`
                    : 'Investigation Resolved'
                : api.resolution_notes
                  ? `Marked Under Investigation — ${api.resolution_notes}`
                  : 'Marked Under Investigation';

        history.push({
            id: `mar-${api.id}-upd`,
            title,
            actor: api.handler?.name || 'IT Admin',
            roleLabel: 'admin',
            date: formatShortDate(api.resolved_at || api.reported_at),
            active: true,
            dotColor: uiStatus === 'Resolved' ? 'dark' : 'blue',
        });
    }

    history.push({
        id: `mar-${api.id}-sub`,
        title: 'Incident Report Submitted',
        actor: api.reporter?.name || 'Staff Member',
        roleLabel: 'staff',
        date: formatShortDate(api.reported_at),
        active: history.length === 0,
        dotColor: history.length === 0 ? 'red' : 'hollow',
    });

    return {
        id: api.id,
        reportId: api.report_code,
        assetName: api.asset?.name || `Asset #${api.asset_id}`,
        incidentType: mapBackendIncidentTypeToUi(api.incident_type),
        lastKnownLocation: api.last_known_location,
        lastSeenDate: formatShortDate(api.last_seen_date),
        description: api.description,
        evidenceFileName: api.evidence_path || undefined,
        dateReported: formatShortDate(api.reported_at),
        reportedBy: api.reporter?.name || 'Staff Member',
        department: api.department?.name || 'Air Peace',
        status: uiStatus,
        history,
    };
}

export function mapApiUserToOrgEmployee(
    api: ApiUser,
    activeAssetCount = 0,
): OrganizationEmployee {
    return {
        id: api.id,
        employeeId: api.employee_number || `EMP-${String(api.id).padStart(4, '0')}`,
        name: api.name,
        initials: computeInitials(api.name),
        avatarColor: pickAvatarColor(api.id),
        email: api.email,
        role: api.role?.name || 'Staff',
        department: api.department?.name || 'Unassigned',
        location: 'Lagos HQ — Ikeja',
        assignedAssetsCount: activeAssetCount,
        status: api.is_active ? 'Active' : 'Inactive',
    };
}

export function mapApiDepartmentToOrgDept(
    api: ApiDepartment,
    officerName = 'Unassigned',
): OrganizationDepartment {
    return {
        id: api.id,
        name: api.name,
        officerName,
        officerInitials: computeInitials(officerName),
        officerAvatarColor: pickAvatarColor(officerName),
        location: api.description || `${api.code} Operations`,
        employeesCount: api.users_count ?? 0,
        assignedAssetsCount: api.assets_count ?? 0,
        status: 'Active',
    };
}

/* -------------------------------------------------------------------------- */
/* API Request Functions                                                      */
/* -------------------------------------------------------------------------- */

export const itamApi = {
    async fetchAssets(): Promise<ApiAsset[]> {
        const res = await axios.get<{ data: ApiAsset[] }>('/api/assets');
        return res.data.data ?? [];
    },
    async fetchMyAssets(): Promise<ApiAsset[]> {
        const res = await axios.get<{ data: ApiAsset[] }>('/api/my-assets');
        return res.data.data ?? [];
    },
    async createAsset(payload: {
        category_id: number;
        department_id?: number | null;
        asset_tag: string;
        name: string;
        serial_number?: string | null;
        condition?: string;
        status?: string;
        location?: string | null;
        description?: string | null;
    }): Promise<ApiAsset> {
        const res = await axios.post<{ data: ApiAsset }>('/api/assets', payload);
        return res.data.data;
    },
    async updateAsset(
        id: number,
        payload: Partial<{
            category_id: number;
            department_id: number | null;
            asset_tag: string;
            name: string;
            serial_number: string | null;
            condition: string;
            status: string;
            location: string | null;
            description: string | null;
        }>,
    ): Promise<ApiAsset> {
        const res = await axios.put<{ data: ApiAsset }>(`/api/assets/${id}`, payload);
        return res.data.data;
    },

    async fetchAssignments(): Promise<ApiAssetAssignment[]> {
        const res = await axios.get<{ data: ApiAssetAssignment[] }>('/api/assignments');
        return res.data.data ?? [];
    },
    async createAssignment(payload: {
        asset_id: number;
        user_id: number;
        department_id?: number | null;
        notes?: string | null;
    }): Promise<ApiAssetAssignment> {
        const res = await axios.post<{ data: ApiAssetAssignment }>('/api/assignments', payload);
        return res.data.data;
    },
    async returnAssignment(
        id: number,
        payload: {
            condition?: string;
            status?: string;
            notes?: string | null;
        },
    ): Promise<ApiAssetAssignment> {
        const res = await axios.post<{ data: ApiAssetAssignment }>(
            `/api/assignments/${id}/return`,
            payload,
        );
        return res.data.data;
    },

    async fetchMaintenanceRequests(): Promise<ApiMaintenanceRequest[]> {
        const res = await axios.get<{ data: ApiMaintenanceRequest[] }>(
            '/api/maintenance-requests',
        );
        return res.data.data ?? [];
    },
    async createMaintenanceRequest(payload: {
        asset_id: number;
        title: string;
        description: string;
        priority?: 'low' | 'medium' | 'high' | 'critical';
    }): Promise<ApiMaintenanceRequest> {
        const res = await axios.post<{ data: ApiMaintenanceRequest }>(
            '/api/maintenance-requests',
            payload,
        );
        return res.data.data;
    },
    async updateMaintenanceRequest(
        id: number,
        payload: {
            status?: string;
            asset_status?: string;
            asset_condition?: string;
        },
    ): Promise<ApiMaintenanceRequest> {
        const res = await axios.put<{ data: ApiMaintenanceRequest }>(
            `/api/maintenance-requests/${id}`,
            payload,
        );
        return res.data.data;
    },
    async createMaintenanceLog(
        requestId: number,
        payload: {
            activity_type: string;
            description: string;
            request_status?: string;
        },
    ): Promise<ApiMaintenanceLog> {
        const res = await axios.post<{ data: ApiMaintenanceLog }>(
            `/api/maintenance-requests/${requestId}/logs`,
            payload,
        );
        return res.data.data;
    },

    async fetchAssetRequests(): Promise<ApiAssetRequest[]> {
        const res = await axios.get<{ data: ApiAssetRequest[] }>('/api/asset-requests');
        return res.data.data ?? [];
    },
    async createAssetRequest(payload: {
        request_type: 'new_asset' | 'replacement';
        category_id?: number | null;
        asset_id?: number | null;
        specification: string;
        request_reason?: string | null;
        justification: string;
    }): Promise<ApiAssetRequest> {
        const res = await axios.post<{ data: ApiAssetRequest }>('/api/asset-requests', payload);
        return res.data.data;
    },
    async updateAssetRequest(
        id: number,
        payload: {
            status?: string;
            review_notes?: string | null;
        },
    ): Promise<ApiAssetRequest> {
        const res = await axios.put<{ data: ApiAssetRequest }>(
            `/api/asset-requests/${id}`,
            payload,
        );
        return res.data.data;
    },

    async fetchMissingReports(): Promise<ApiMissingAssetReport[]> {
        const res = await axios.get<{ data: ApiMissingAssetReport[] }>(
            '/api/missing-asset-reports',
        );
        return res.data.data ?? [];
    },
    async createMissingReport(payload: {
        asset_id: number;
        incident_type: string;
        last_known_location: string;
        last_seen_date: string;
        description: string;
        declaration_confirmed: boolean;
    }): Promise<ApiMissingAssetReport> {
        const res = await axios.post<{ data: ApiMissingAssetReport }>(
            '/api/missing-asset-reports',
            payload,
        );
        return res.data.data;
    },
    async updateMissingReport(
        id: number,
        payload: {
            status?: string;
            resolution_notes?: string | null;
        },
    ): Promise<ApiMissingAssetReport> {
        const res = await axios.put<{ data: ApiMissingAssetReport }>(
            `/api/missing-asset-reports/${id}`,
            payload,
        );
        return res.data.data;
    },

    async fetchDepartments(): Promise<ApiDepartment[]> {
        const res = await axios.get<{ data: ApiDepartment[] }>('/api/departments');
        return res.data.data ?? [];
    },
    async createDepartment(payload: {
        name: string;
        code: string;
        description?: string | null;
    }): Promise<ApiDepartment> {
        const res = await axios.post<{ data: ApiDepartment }>('/api/departments', payload);
        return res.data.data;
    },
    async updateDepartment(
        id: number,
        payload: Partial<{ name: string; code: string; description: string | null }>,
    ): Promise<ApiDepartment> {
        const res = await axios.put<{ data: ApiDepartment }>(`/api/departments/${id}`, payload);
        return res.data.data;
    },

    async fetchUsers(): Promise<ApiUser[]> {
        const res = await axios.get<{ data: ApiUser[] }>('/api/users');
        return res.data.data ?? [];
    },
    async createUser(payload: {
        name: string;
        email: string;
        password: string;
        role_id: number;
        department_id?: number | null;
        employee_number?: string | null;
        is_active?: boolean;
    }): Promise<ApiUser> {
        const res = await axios.post<{ data: ApiUser }>('/api/users', payload);
        return res.data.data;
    },
    async updateUser(
        id: number,
        payload: Partial<{
            name: string;
            email: string;
            password: string;
            role_id: number;
            department_id: number | null;
            employee_number: string | null;
            is_active: boolean;
        }>,
    ): Promise<ApiUser> {
        const res = await axios.put<{ data: ApiUser }>(`/api/users/${id}`, payload);
        return res.data.data;
    },

    async fetchCategories(): Promise<ApiAssetCategory[]> {
        const res = await axios.get<{ data: ApiAssetCategory[] }>('/api/asset-categories');
        return res.data.data ?? [];
    },
    async fetchRoles(): Promise<ApiRole[]> {
        const res = await axios.get<{ data: ApiRole[] }>('/api/roles');
        return res.data.data ?? [];
    },
};
