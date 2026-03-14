import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-col flex-1 ml-64">
        <Header />
        <main
          className="flex-1 overflow-y-auto p-6 mt-16 bg-background"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
