import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AddAssetDrawer from '../assets/AddAssetDrawer';
import AdminAssetDetailDrawer from '../assets/AdminAssetDetailDrawer';
import ImportAssetsDrawer from '../assets/ImportAssetsDrawer';
import AdminAssetRequestsDrawer from '../assignments/AdminAssetRequestsDrawer';
import AssignmentDetailDrawer from '../assignments/AssignmentDetailDrawer';
import NewAssignmentDrawer from '../assignments/NewAssignmentDrawer';
import AdminMissingReportsDrawer from '../maintenance/AdminMissingReportsDrawer';
import MaintenanceRequestDetailDrawer from '../staff/MaintenanceRequestDetailDrawer';
import ReportFaultDrawer from '../staff/ReportFaultDrawer';
import ReportMissingAssetDrawer from '../staff/ReportMissingAssetDrawer';
import RequestAssetDrawer from '../staff/RequestAssetDrawer';
import StaffAssetDetailDrawer from '../staff/StaffAssetDetailDrawer';
import ViewAssetRequestsDrawer from '../staff/ViewAssetRequestsDrawer';
import Header from './Header';
import Sidebar from './Sidebar';

export default function AppLayout() {
    const [sidebarExpanded, setSidebarExpanded] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="app-shell">
            <Sidebar
                expanded={sidebarExpanded}
                onExpandedChange={setSidebarExpanded}
                mobileOpen={mobileMenuOpen}
                onMobileClose={() => setMobileMenuOpen(false)}
            />

            <div className="app-shell__main">
                <Header
                    onMobileMenuToggle={() => setMobileMenuOpen((prev) => !prev)}
                />

                <main className="app-shell__content">
                    <Outlet />
                </main>
            </div>

            <ReportFaultDrawer />
            <RequestAssetDrawer />
            <ViewAssetRequestsDrawer />
            <ReportMissingAssetDrawer />
            <StaffAssetDetailDrawer />
            <MaintenanceRequestDetailDrawer />
            <NewAssignmentDrawer />
            <AssignmentDetailDrawer />
            <AdminAssetRequestsDrawer />
            <AdminMissingReportsDrawer />
            <AddAssetDrawer />
            <AdminAssetDetailDrawer />
            <ImportAssetsDrawer />
        </div>
    );
}
