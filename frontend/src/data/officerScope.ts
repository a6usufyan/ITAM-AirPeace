import type {
    Asset,
    AssignmentRecord,
    MaintenanceRequest,
    StaffAssetRequest,
} from '../types/asset';

export function filterAssetsForDepartment(
    assets: Asset[],
    department: string,
    assignments: AssignmentRecord[],
): Asset[] {
    const deptLower = department.trim().toLowerCase();
    if (!deptLower) return assets;

    const deptSerials = new Set(
        assignments
            .filter((a) => a.department.trim().toLowerCase() === deptLower)
            .map((a) => a.serialNo),
    );

    return assets.filter((asset) => {
        if (asset.department?.trim().toLowerCase() === deptLower) return true;
        if (asset.assignedTo?.name.trim().toLowerCase() === deptLower) return true;
        if (deptSerials.has(asset.serialNo)) return true;
        return false;
    });
}

export function filterAssignmentsForDepartment(
    assignments: AssignmentRecord[],
    department: string,
): AssignmentRecord[] {
    const deptLower = department.trim().toLowerCase();
    if (!deptLower) return assignments;
    return assignments.filter(
        (rec) => rec.department.trim().toLowerCase() === deptLower,
    );
}

export function filterMaintenanceForDepartment(
    requests: MaintenanceRequest[],
    department: string,
): MaintenanceRequest[] {
    const deptLower = department.trim().toLowerCase();
    if (!deptLower) return requests;
    return requests.filter(
        (r) => (r.department || '').trim().toLowerCase() === deptLower,
    );
}

export function filterAssetRequestsForDepartment(
    requests: StaffAssetRequest[],
    department: string,
): StaffAssetRequest[] {
    const deptLower = department.trim().toLowerCase();
    if (!deptLower) return requests;
    return requests.filter(
        (r) => (r.requesterDepartment || '').trim().toLowerCase() === deptLower,
    );
}
