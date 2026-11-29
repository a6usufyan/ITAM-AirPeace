import type { ReactNode } from 'react';

export type BadgeTone =
    | 'green'
    | 'grey'
    | 'orange'
    | 'blue'
    | 'red'
    | 'yellow'
    | 'category';

interface BadgeProps {
    tone: BadgeTone;
    children: ReactNode;
    className?: string;
}

export default function Badge({ tone, children, className = '' }: BadgeProps) {
    return (
        <span className={`ui-badge ui-badge--${tone} ${className}`.trim()}>
            {children}
        </span>
    );
}
