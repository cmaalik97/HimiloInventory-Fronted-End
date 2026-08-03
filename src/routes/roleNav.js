import {
  MdSpaceDashboard,
  MdInventory2,
  MdOutlineAddBox,
  MdOutlineOutbox,
  MdHistory,
  MdPeopleAlt,
  MdStorefront,
  MdAssignmentTurnedIn,
  MdPointOfSale,
  MdBarChart,
  MdAccountBalanceWallet,
  MdPayments,
  MdPostAdd,
  MdBadge,
  MdAddBusiness,
} from 'react-icons/md'

// Single source of truth for sidebar nav per role.
// `label` shown to user, `to` is the route, `icon` is the react-icons component.
export const roleNav = {
  admin: {
    title: 'Admin',
    base: '/admin',
    items: [
      { label: 'Dashboard', to: '', icon: MdSpaceDashboard },
      { label: 'Users & Roles', to: 'users', icon: MdPeopleAlt },
      { label: 'Branches', to: 'branches', icon: MdStorefront },
      { label: 'Stock Locations', to: 'stock-locations', icon: MdInventory2 },
      { label: 'All Reports', to: 'reports', icon: MdBarChart },
    ],
  },
  stocker: {
    title: 'Stocker',
    base: '/stocker',
    items: [
      { label: 'Dashboard', to: '', icon: MdSpaceDashboard },
      { label: 'Create Item', to: 'create-item', icon: MdOutlineAddBox },
      { label: 'Stock Out', to: 'stock-out', icon: MdOutlineOutbox },
      { label: 'History', to: 'history', icon: MdHistory },
      { label: 'View Inventory', to: 'inventory', icon: MdInventory2 },
    ],
  },
  'branch-manager': {
    title: 'Branch Manager',
    base: '/branch-manager',
    items: [
      { label: 'Dashboard', to: '', icon: MdSpaceDashboard },
      { label: 'Acceptance', to: 'acceptance', icon: MdAssignmentTurnedIn },
      { label: 'Sales / Outgoing', to: 'sales', icon: MdPointOfSale },
      { label: 'Remaining Stock', to: 'remaining-stock', icon: MdAddBusiness },
      { label: 'History', to: 'history', icon: MdHistory },
      { label: 'View Inventory', to: 'inventory', icon: MdInventory2 },
    ],
  },
  manager: {
    title: 'Manager',
    base: '/manager',
    items: [
      { label: 'Dashboard', to: '', icon: MdSpaceDashboard },
      { label: 'Warehouse Summary', to: 'warehouse-summary', icon: MdInventory2 },
      { label: 'Branch Performance', to: 'branch-performance', icon: MdStorefront },
      { label: 'Item Reports', to: 'item-reports', icon: MdBarChart },
      { label: 'Stock Reports', to: 'stock-reports', icon: MdAccountBalanceWallet },
    ],
  },
  'receiver-manager': {
    title: 'Receipt Manager',
    base: '/receiver-manager',
    items: [
      { label: 'Dashboard', to: '', icon: MdSpaceDashboard },
      { label: 'Add Debt', to: 'add-debt', icon: MdPostAdd },
      { label: 'Receive Payment', to: 'payments', icon: MdPayments },
      { label: 'Transaction History', to: 'transactions', icon: MdHistory },
      { label: 'Customers', to: 'customers', icon: MdBadge },
    ],
  },
}
