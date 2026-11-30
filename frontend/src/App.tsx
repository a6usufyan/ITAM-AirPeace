import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import { useAuth } from './contexts/AuthContext';
import { StaffWorkspaceProvider } from './contexts/StaffWorkspaceContext';
import ComingSoon from './pages/ComingSoon';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import AdminMaintenance from './pages/admin/AdminMaintenance';
import AdminOrganization from './pages/admin/AdminOrganization';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';
import ITAssets from './pages/assets/ITAssets';
import Assignments from './pages/assignments/Assignments';
import OfficerAssets from './pages/officer/OfficerAssets';
import OfficerAssignments from './pages/officer/OfficerAssignments';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import OfficerMaintenance from './pages/officer/OfficerMaintenance';
import OfficerReports from './pages/officer/OfficerReports';
import MaintenanceRequests from './pages/staff/MaintenanceRequests';
import MyAssets from './pages/staff/MyAssets';

function RoleHomeRedirect() {
    const { user } = useAuth();
    const defaultPath =
        user?.role === 'Department Officer'
            ? '/officer/dashboard'
            : '/dashboard';
    return <Navigate to={defaultPath} replace />;
}

function App() {
    return (
        <StaffWorkspaceProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />

                    <Route element={<ProtectedRoute />}>
                        <Route element={<AppLayout />}>
                            {/* Admin IT Assets & Assignments */}
                            <Route path="/assets" element={<ITAssets />} />
                            <Route path="/assignments" element={<Assignments />} />

                            {/* Department Officer Views */}
                            <Route
                                path="/officer/dashboard"
                                element={<OfficerDashboard />}
                            />
                            <Route
                                path="/officer/assets"
                                element={<OfficerAssets />}
                            />
                            <Route
                                path="/officer/assignments"
                                element={<OfficerAssignments />}
                            />
                            <Route
                                path="/officer/maintenance"
                                element={<OfficerMaintenance />}
                            />
                            <Route
                                path="/officer/reports"
                                element={<OfficerReports />}
                            />

                            {/* Staff / User Views */}
                            <Route path="/my-assets" element={<MyAssets />} />
                            <Route
                                path="/maintenance-requests"
                                element={<MaintenanceRequests />} />

                            {/* Shared & Placeholder Routes */}
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route
                                path="/maintenance"
                                element={<AdminMaintenance />}
                            />
                            <Route
                                path="/organization"
                                element={<AdminOrganization />}
                            />
                            <Route
                                path="/reports"
                                element={<AdminReports />}
                            />
                            <Route
                                path="/settings"
                                element={<AdminSettings />}
                            />
                            <Route
                                path="/unauthorized"
                                element={
                                    <ComingSoon moduleName="Unauthorized Access" />
                                }
                            />
                        </Route>
                    </Route>

                    <Route path="/" element={<RoleHomeRedirect />} />

                    <Route path="*" element={<RoleHomeRedirect />} />
                </Routes>
            </BrowserRouter>
        </StaffWorkspaceProvider>
    );
}

export default App;
