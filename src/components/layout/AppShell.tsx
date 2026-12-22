import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { MobileBottomNav, MobileDrawer } from './MobileNav';

export function AppShell() {
  return (
    <div className="flex min-h-screen w-full bg-[#f6f7f6] text-foreground">
      <Sidebar />
      <MobileDrawer />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-24 pt-5 sm:px-6 md:pb-10 md:pt-6">
          <Outlet />
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
