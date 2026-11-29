import type { ReactNode } from 'react';
import {
    BarChart3,
    ClipboardList,
    Clock,
    LayoutDashboard,
    Settings,
    Users,
    Wrench,
} from 'lucide-react';
import ComingSoonView from '../components/ui/ComingSoon';

const MODULE_ICONS: Record<string, ReactNode> = {
    Dashboard: <LayoutDashboard size={28} strokeWidth={1.75} />,
    Assignments: <ClipboardList size={28} strokeWidth={1.75} />,
    Maintenance: <Wrench size={28} strokeWidth={1.75} />,
    Organization: <Users size={28} strokeWidth={1.75} />,
    'Reports & Analytics': <BarChart3 size={28} strokeWidth={1.75} />,
    Settings: <Settings size={28} strokeWidth={1.75} />,
};

interface ComingSoonPageProps {
    moduleName: string;
}

export default function ComingSoon({ moduleName }: ComingSoonPageProps) {
    return (
        <section className="coming-soon-page">
            <ComingSoonView
                title={moduleName}
                icon={
                    MODULE_ICONS[moduleName] || (
                        <Clock size={28} strokeWidth={1.75} />
                    )
                }
            />
        </section>
    );
}
