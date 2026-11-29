import { Building2 } from 'lucide-react';

interface AvatarProps {
    type?: 'employee' | 'department';
    name: string;
    initials?: string;
    color?: string;
    size?: 'sm' | 'md';
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0 || !parts[0]) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Avatar({
    type = 'employee',
    name,
    initials,
    color = '#0088CC',
    size = 'sm',
}: AvatarProps) {
    if (type === 'department') {
        return (
            <span
                className={`ui-avatar ui-avatar--dept ui-avatar--${size}`}
                title={name}
                aria-hidden="true"
            >
                <Building2 size={size === 'sm' ? 12 : 14} strokeWidth={2} />
            </span>
        );
    }

    const displayInitials = initials || getInitials(name);

    return (
        <span
            className={`ui-avatar ui-avatar--emp ui-avatar--${size}`}
            style={{ backgroundColor: color }}
            title={name}
            aria-hidden="true"
        >
            {displayInitials}
        </span>
    );
}
