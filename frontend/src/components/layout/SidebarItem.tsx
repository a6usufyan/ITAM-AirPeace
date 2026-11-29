import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

export interface SidebarNavItem {
    id: string;
    label: string;
    path: string;
    icon: ReactNode;
}

interface SidebarItemProps {
    item: SidebarNavItem;
    expanded: boolean;
    onNavigate?: () => void;
}

export default function SidebarItem({
    item,
    expanded,
    onNavigate,
}: SidebarItemProps) {
    return (
        <NavLink
            to={item.path}
            onClick={onNavigate}
            title={!expanded ? item.label : undefined}
            className={({ isActive }) =>
                `sidebar-item ${isActive ? 'is-active' : ''} ${
                    expanded ? 'is-expanded' : 'is-collapsed'
                }`
            }
        >
            <span className="sidebar-item__icon" aria-hidden="true">
                {item.icon}
            </span>
            <span className="sidebar-item__label">{item.label}</span>
        </NavLink>
    );
}
