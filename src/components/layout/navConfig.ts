import {
  LayoutGrid,
  Sparkles,
  MessageSquareText,
  FileText,
  History,
  BarChart3,
  type LucideIcon,
} from 'lucide-react';

export interface NavItemConfig {
  label: string;
  mobileLabel: string;
  path: string;
  icon: LucideIcon;
  showInBottomNav?: boolean;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    label: 'Overview',
    mobileLabel: 'Overview',
    path: '/',
    icon: LayoutGrid,
    showInBottomNav: true,
  },
  {
    label: 'Verify Answer',
    mobileLabel: 'Verify',
    path: '/verify',
    icon: Sparkles,
    showInBottomNav: true,
  },
  {
    label: 'Grounded Chat',
    mobileLabel: 'Chat',
    path: '/chat',
    icon: MessageSquareText,
  },
  {
    label: 'Documents',
    mobileLabel: 'Documents',
    path: '/documents',
    icon: FileText,
    showInBottomNav: true,
  },
  {
    label: 'Review History',
    mobileLabel: 'History',
    path: '/history',
    icon: History,
    showInBottomNav: true,
  },
  {
    label: 'Evaluation',
    mobileLabel: 'Evaluation',
    path: '/evaluation',
    icon: BarChart3,
  },
];
