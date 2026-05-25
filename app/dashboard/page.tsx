import { requireUser } from '@/lib/auth';
import AdminDashboard from './admin-dashboard';
import ManagerDashboard from './manager-dashboard';
import StaffDashboard from './staff-dashboard';
import StorekeeperDashboard from './storekeeper-dashboard';

export default async function DashboardPage() {
  const user = await requireUser();

  // Render dashboard based on user role
  switch (user.role) {
    case 'ADMIN':
      return <AdminDashboard user={user} />;
    case 'MANAGER':
      return <ManagerDashboard user={user} />;
    case 'STOREKEEPER':
      return <StorekeeperDashboard user={user} />;
    case 'STAFF':
      return <StaffDashboard user={user} />;
    default:
      return <StaffDashboard user={user} />;
  }
}
