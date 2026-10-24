import {
  LayoutDashboard, PawPrint, BellRing, Sparkles, SearchX, HeartHandshake, Dog, Map, Scissors, CalendarClock,
  Home, Inbox, ShoppingBag, Store, Building2, PackageSearch, Receipt, Bell, Star, Flag, UserCog,
  ShieldCheck, Users, FileWarning, BadgeCheck, Tags, Boxes, ListChecks, MessageSquareText, GitCompare,
  Megaphone, ScrollText, ClipboardList, Wallet, FolderTree,
} from 'lucide-react';

/** Sidebar sections for regular users. */
export const userNav = [
  { section: 'Overview', items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    section: 'My pets',
    items: [
      { to: '/pets', label: 'Pets', icon: PawPrint },
      { to: '/reminders', label: 'Reminders', icon: BellRing },
      { to: '/pet-names', label: 'Name generator', icon: Sparkles },
    ],
  },
  {
    section: 'Community',
    items: [
      { to: '/lost-pets', label: 'Lost pets', icon: SearchX },
      { to: '/found-pets', label: 'Found pets', icon: HeartHandshake },
      { to: '/stray-reports', label: 'Stray reports', icon: Dog },
      { to: '/map', label: 'Nearby map', icon: Map },
    ],
  },
  {
    section: 'Services & rentals',
    items: [
      { to: '/services', label: 'Pet services', icon: Scissors },
      { to: '/bookings', label: 'Bookings', icon: CalendarClock },
      { to: '/rentals', label: 'Pet rentals', icon: Home },
      { to: '/rental-requests', label: 'Rental requests', icon: Inbox },
    ],
  },
  {
    section: 'Marketplace',
    items: [
      { to: '/marketplace/products', label: 'Products', icon: ShoppingBag },
      { to: '/marketplace/pet-sales', label: 'Pets for sale', icon: Store },
      { to: '/businesses', label: 'My business', icon: Building2 },
      { to: '/my-listings', label: 'My listings', icon: PackageSearch },
      { to: '/orders', label: 'Orders', icon: Receipt },
    ],
  },
  {
    section: 'Account',
    items: [
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: 'notifications' },
      { to: '/my-reviews', label: 'My reviews', icon: Star },
      { to: '/complaints', label: 'Complaints', icon: Flag },
      { to: '/profile', label: 'Profile & security', icon: UserCog },
    ],
  },
];

/** Sidebar sections for the admin console. */
export const adminNav = [
  { section: 'Admin', items: [{ to: '/admin', label: 'Overview', icon: ShieldCheck, end: true }] },
  {
    section: 'People & pets',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/pets', label: 'Pets', icon: PawPrint },
      { to: '/admin/pet-reports', label: 'Pet profile reports', icon: FileWarning },
    ],
  },
  {
    section: 'Marketplace',
    items: [
      { to: '/admin/businesses', label: 'Business verification', icon: BadgeCheck },
      { to: '/admin/products', label: 'Product approval', icon: Boxes },
      { to: '/admin/pet-sales', label: 'Pet sale approval', icon: Store },
      { to: '/admin/services', label: 'Service moderation', icon: Scissors },
      { to: '/admin/transactions', label: 'Bookings & orders', icon: Wallet },
    ],
  },
  {
    section: 'Community',
    items: [
      { to: '/admin/lost-found', label: 'Lost & found', icon: SearchX },
      { to: '/admin/matches', label: 'Smart matches', icon: GitCompare },
      { to: '/admin/reviews', label: 'Reviews', icon: Star },
      { to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
      { to: '/admin/chatbot', label: 'Chatbot monitor', icon: MessageSquareText },
    ],
  },
  {
    section: 'Configuration',
    items: [
      { to: '/admin/categories', label: 'Categories & types', icon: FolderTree },
      { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/admin/audit-logs', label: 'Audit logs', icon: ScrollText },
      { to: '/admin/profile', label: 'Admin profile', icon: Tags },
    ],
  },
];

export const ListIcon = ListChecks;
