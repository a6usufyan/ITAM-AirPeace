import { useStaffWorkspace } from '../contexts/StaffWorkspaceContext';
import ComingSoon from './ComingSoon';
import StaffDashboard from './staff/StaffDashboard';

export default function Dashboard() {
    const { activeRole } = useStaffWorkspace();

    if (activeRole === 'Staff') {
        return <StaffDashboard />;
    }

    return <ComingSoon moduleName="Dashboard" />;
}
