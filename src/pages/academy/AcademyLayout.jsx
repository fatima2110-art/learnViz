import { Outlet } from 'react-router-dom';
import AcademySidebar from '@/components/academy/AcademySidebar';

export default function AcademyLayout() {
  return (
    <div className="h-screen overflow-hidden flex" style={{ background: '#ECFCF5' }}>
      <div className="hidden lg:block shrink-0 h-full">
        <AcademySidebar />
      </div>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
