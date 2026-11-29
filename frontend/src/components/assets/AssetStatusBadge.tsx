import type {
    AssetCondition,
    AssetRequestStatus,
    AssetStatus,
    AssignmentStatus,
    MaintenanceRequestStatus,
} from '../../types/asset';
import Badge, { type BadgeTone } from '../ui/Badge';

const STATUS_TONE_MAP: Record<AssetStatus, BadgeTone> = {
    'In Use': 'green',
    Unassigned: 'grey',
    Maintenance: 'orange',
    'In Transit': 'blue',
    EOL: 'red',
};

const CONDITION_TONE_MAP: Record<AssetCondition, BadgeTone> = {
    Excellent: 'green',
    Good: 'blue',
    Bad: 'orange',
    Damaged: 'red',
};

const MAINTENANCE_STATUS_TONE_MAP: Record<
    MaintenanceRequestStatus,
    BadgeTone
> = {
    Open: 'blue',
    Pending: 'yellow',
    Closed: 'grey',
};

const ASSIGNMENT_STATUS_TONE_MAP: Record<AssignmentStatus, BadgeTone> = {
    Active: 'green',
    Returned: 'grey',
};

const ASSET_REQUEST_STATUS_TONE_MAP: Record<AssetRequestStatus, BadgeTone> = {
    Pending: 'yellow',
    Closed: 'grey',
};

export function AssetStatusBadge({
    status,
    className = '',
}: {
    status: AssetStatus;
    className?: string;
}) {
    return (
        <Badge tone={STATUS_TONE_MAP[status]} className={className}>
            {status}
        </Badge>
    );
}

export function AssetConditionBadge({
    condition,
    className = '',
}: {
    condition: AssetCondition;
    className?: string;
}) {
    return (
        <Badge tone={CONDITION_TONE_MAP[condition]} className={className}>
            {condition}
        </Badge>
    );
}

export function MaintenanceStatusBadge({
    status,
    className = '',
}: {
    status: MaintenanceRequestStatus;
    className?: string;
}) {
    return (
        <Badge
            tone={MAINTENANCE_STATUS_TONE_MAP[status]}
            className={className}
        >
            {status}
        </Badge>
    );
}

export function AssignmentStatusBadge({
    status,
    className = '',
}: {
    status: AssignmentStatus;
    className?: string;
}) {
    return (
        <Badge tone={ASSIGNMENT_STATUS_TONE_MAP[status]} className={className}>
            {status}
        </Badge>
    );
}

export function AssetRequestStatusBadge({
    status,
    className = '',
}: {
    status: AssetRequestStatus;
    className?: string;
}) {
    return (
        <Badge
            tone={ASSET_REQUEST_STATUS_TONE_MAP[status]}
            className={className}
        >
            {status}
        </Badge>
    );
}

export default AssetStatusBadge;
