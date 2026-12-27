import {
  LayoutDashboard, PawPrint, BellRing, Sparkles, SearchX, HeartHandshake, Dog, Map, Scissors, CalendarClock,
  Home, Inbox, ShoppingBag, Store, Building2, PackageSearch, Receipt, Bell, Star, Flag, UserCog,
  ShieldCheck, Users, FileWarning, BadgeCheck, Tags, Boxes, ListChecks, MessageSquareText, GitCompare,
  Megaphone, ScrollText, ClipboardList, Wallet, FolderTree,
} from 'lucide-react';

/** Sidebar sections for regular users. */
export const userNav = [
  { section: 'nav.overview', items: [{ to: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard }] },
  {
    section: 'nav.myPets',
    items: [
      { to: '/pets', label: 'nav.pets', icon: PawPrint },
      { to: '/reminders', label: 'nav.reminders', icon: BellRing },
      { to: '/pet-names', label: 'nav.nameGenerator', icon: Sparkles },
    ],
  },
  {
    section: 'nav.community',
    items: [
      { to: '/lost-pets', label: 'nav.lostPets', icon: SearchX },
      { to: '/found-pets', label: 'nav.foundPets', icon: HeartHandshake },
      { to: '/stray-reports', label: 'nav.strayReports', icon: Dog },
      { to: '/map', label: 'nav.nearbyMap', icon: Map },
    ],
  },
  {
    section: 'nav.servicesRentals',
    items: [
      { to: '/services', label: 'nav.services', icon: Scissors },
      { to: '/bookings', label: 'nav.bookings', icon: CalendarClock },
      { to: '/rentals', label: 'nav.rentals', icon: Home },
      { to: '/rental-requests', label: 'nav.rentalRequests', icon: Inbox },
    ],
  },
  {
    section: 'nav.marketplace',
    items: [
      { to: '/marketplace/products', label: 'nav.products', icon: ShoppingBag },
      { to: '/marketplace/pet-sales', label: 'nav.petsForSale', icon: Store },
      { to: '/businesses', label: 'nav.myBusiness', icon: Building2 },
      { to: '/my-listings', label: 'nav.myListings', icon: PackageSearch },
      { to: '/orders', label: 'nav.orders', icon: Receipt },
    ],
  },
  {
    section: 'nav.account',
    items: [
      { to: '/notifications', label: 'nav.notifications', icon: Bell, badge: 'notifications' },
      { to: '/my-reviews', label: 'nav.myReviews', icon: Star },
      { to: '/complaints', label: 'nav.complaints', icon: Flag },
      { to: '/profile', label: 'nav.profileSecurity', icon: UserCog },
    ],
  },
];

/** Sidebar sections for the admin console. */
export const adminNav = [
  { section: 'nav.admin', items: [{ to: '/admin', label: 'nav.overview', icon: ShieldCheck, end: true }] },
  {
    section: 'nav.peoplePets',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/pets', label: 'Pets', icon: PawPrint },
      { to: '/admin/pet-reports', label: 'nav.petProfileReports', icon: FileWarning },
    ],
  },
  {
    section: 'nav.marketplace',
    items: [
      { to: '/admin/businesses', label: 'nav.businessVerification', icon: BadgeCheck },
      { to: '/admin/products', label: 'nav.productApproval', icon: Boxes },
      { to: '/admin/pet-sales', label: 'nav.petSaleApproval', icon: Store },
      { to: '/admin/services', label: 'nav.serviceModeration', icon: Scissors },
      { to: '/admin/transactions', label: 'nav.bookingsOrders', icon: Wallet },
    ],
  },
  {
    section: 'nav.community',
    items: [
      { to: '/admin/lost-found', label: 'Lost & found', icon: SearchX },
      { to: '/admin/matches', label: 'nav.smartMatches', icon: GitCompare },
      { to: '/admin/reviews', label: 'nav.reviews', icon: Star },
      { to: '/admin/complaints', label: 'nav.complaints', icon: ClipboardList },
      { to: '/admin/chatbot', label: 'nav.chatbotMonitor', icon: MessageSquareText },
    ],
  },
  {
    section: 'nav.configuration',
    items: [
      { to: '/admin/categories', label: 'nav.categoriesTypes', icon: FolderTree },
      { to: '/admin/announcements', label: 'nav.announcements', icon: Megaphone },
      { to: '/admin/audit-logs', label: 'nav.auditLogs', icon: ScrollText },
      { to: '/admin/profile', label: 'nav.adminProfile', icon: Tags },
    ],
  },
];

export const ListIcon = ListChecks;
