import { useStaffWorkspace } from '../contexts/StaffWorkspaceContext';
import AdminDashboard from './admin/AdminDashboard';
import OfficerDashboard from './officer/OfficerDashboard';
import StaffDashboard from './staff/StaffDashboard';

export default function Dashboard() {
    const { activeRole } = useStaffWorkspace();

    if (activeRole === 'Staff') {
        return <StaffDashboard />;
    }

    if (activeRole === 'Department Officer') {
        return <OfficerDashboard />;
    }

    return <AdminDashboard />;
}
