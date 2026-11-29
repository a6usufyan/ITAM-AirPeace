import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import { useStaffWorkspace } from '../../contexts/StaffWorkspaceContext';
import Button from './Button';

interface ComingSoonViewProps {
    title: string;
    icon?: ReactNode;
    description?: string;
}

export default function ComingSoonView({
    title,
    icon,
    description = 'This module is currently under development and will be available once its design specification is finalised.',
}: ComingSoonViewProps) {
    const navigate = useNavigate();
    const { activeRole } = useStaffWorkspace();

    const returnPath = activeRole === 'Staff' ? '/my-assets' : '/assets';
    const returnLabel =
        activeRole === 'Staff' ? 'Back to My Assets' : 'Back to IT Assets';

    return (
        <div className="coming-soon-card">
            <div className="coming-soon-card__icon" aria-hidden="true">
                {icon || <Clock size={28} strokeWidth={1.75} />}
            </div>
            <p className="coming-soon-card__module">{title}</p>
            <h1 className="coming-soon-card__heading">Coming Soon</h1>
            <p className="coming-soon-card__text">{description}</p>
            <div className="coming-soon-card__actions">
                <Button
                    variant="outline-pill"
                    icon={<ArrowLeft size={15} />}
                    onClick={() => navigate(returnPath)}
                >
                    {returnLabel}
                </Button>
            </div>
        </div>
    );
}
