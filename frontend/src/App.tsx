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
import ITAssets from './pages/assets/ITAssets';
import Assignments from './pages/assignments/Assignments';
import MaintenanceRequests from './pages/staff/MaintenanceRequests';
import MyAssets from './pages/staff/MyAssets';

function RoleHomeRedirect() {
    const { user } = useAuth();
    const defaultPath = user?.role === 'Staff' ? '/my-assets' : '/assets';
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

                            {/* Staff / User Views */}
                            <Route path="/my-assets" element={<MyAssets />} />
                            <Route
                                path="/maintenance-requests"
                                element={<MaintenanceRequests />} />

                            {/* Shared & Placeholder Routes */}
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route
                                path="/maintenance"
                                element={<ComingSoon moduleName="Maintenance" />}
                            />
                            <Route
                                path="/organization"
                                element={<ComingSoon moduleName="Organization" />}
                            />
                            <Route
                                path="/reports"
                                element={
                                    <ComingSoon moduleName="Reports & Analytics" />
                                }
                            />
                            <Route
                                path="/settings"
                                element={<ComingSoon moduleName="Settings" />}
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
