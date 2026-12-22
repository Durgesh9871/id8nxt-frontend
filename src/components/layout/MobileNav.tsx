import { NavLink } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { BrandLogo } from '@/components/common/BrandLogo';
import {
  Dialog,
  DialogDescription,
  DialogTitle,
  SheetCloseButton,
  SheetContent,
} from '@/components/ui/dialog';
import { useWorkspace } from '@/providers/WorkspaceProvider';
import { NAV_ITEMS } from './navConfig';

export function MobileDrawer() {
  const { mobileNavOpen, setMobileNavOpen } = useWorkspace();

  return (
    <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <SheetContent side="left" className="flex flex-col">
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <BrandLogo showSubtitle />
          <SheetCloseButton label="Close navigation menu" />
        </div>
        <DialogTitle className="sr-only">Navigation menu</DialogTitle>
        <DialogDescription className="sr-only">
          Navigate between GroundCheck AI pages.
        </DialogDescription>
        <nav aria-label="Mobile navigation" className="flex flex-1 flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-foreground/80 hover:bg-muted',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px]',
                        isActive ? 'text-primary' : 'text-muted-foreground',
                      )}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </SheetContent>
    </Dialog>
  );
}

export function MobileBottomNav() {
  const items = NAV_ITEMS.filter((item) => item.showInBottomNav);

  return (
    <nav
      aria-label="Quick mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-border bg-white/95 px-2 backdrop-blur md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors',
                isActive
                  ? 'bg-primary-soft text-primary'
                  : 'text-muted-foreground hover:text-foreground',
              )
            }
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            <span>{item.mobileLabel}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
