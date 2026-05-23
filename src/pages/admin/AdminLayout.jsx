import { Outlet } from 'react-router-dom';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminLayout() {
  return (
    <div className="h-screen overflow-hidden flex" style={{ background: '#F2EDFF' }}>
      <div className="hidden lg:block shrink-0 h-full">
        <AdminSidebar />
      </div>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
