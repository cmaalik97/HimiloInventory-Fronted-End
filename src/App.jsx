import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import SignIn from './pages/auth/SignIn'
import ProtectedRoute from './components/ProtectedRoute'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminBranches from './pages/admin/AdminBranches'
import AdminStockLocations from './pages/admin/AdminStockLocations'
import AdminReports from './pages/admin/AdminReports'

import StockerDashboard from './pages/stocker/StockerDashboard'
import CreateItem from './pages/stocker/CreateItem'
import StockOut from './pages/stocker/StockOut'
import StockerHistory from './pages/stocker/StockerHistory'
import StockerInventory from './pages/stocker/StockerInventory'

import BranchManagerDashboard from './pages/branch-manager/BranchManagerDashboard'
import Acceptance from './pages/branch-manager/Acceptance'
import Sales from './pages/branch-manager/Sales'
import RemainingStock from './pages/branch-manager/RemainingStock'
import BranchManagerHistory from './pages/branch-manager/BranchManagerHistory'
import BranchManagerInventory from './pages/branch-manager/BranchManagerInventory'

import ManagerDashboard from './pages/manager/ManagerDashboard'
import WarehouseSummary from './pages/manager/WarehouseSummary'
import BranchPerformance from './pages/manager/BranchPerformance'
import ItemReports from './pages/manager/ItemReports'
import StockReports from './pages/manager/StockReports'

import ReceiverManagerDashboard from './pages/receiver-manager/ReceiverManagerDashboard'
import AddDebt from './pages/receiver-manager/AddDebt'
import Payments from './pages/receiver-manager/Payments'
import Transactions from './pages/receiver-manager/Transactions'
import Customers from './pages/receiver-manager/Customers'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<SignIn />} />

      <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute role="ADMIN"><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/branches" element={<ProtectedRoute role="ADMIN"><AdminBranches /></ProtectedRoute>} />
      <Route path="/admin/stock-locations" element={<ProtectedRoute role="ADMIN"><AdminStockLocations /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute role="ADMIN"><AdminReports /></ProtectedRoute>} />

      <Route path="/stocker" element={<ProtectedRoute role="STOCKER"><StockerDashboard /></ProtectedRoute>} />
      <Route path="/stocker/create-item" element={<ProtectedRoute role="STOCKER"><CreateItem /></ProtectedRoute>} />
      <Route path="/stocker/stock-out" element={<ProtectedRoute role="STOCKER"><StockOut /></ProtectedRoute>} />
      <Route path="/stocker/history" element={<ProtectedRoute role="STOCKER"><StockerHistory /></ProtectedRoute>} />
      <Route path="/stocker/inventory" element={<ProtectedRoute role="STOCKER"><StockerInventory /></ProtectedRoute>} />

      <Route path="/branch-manager" element={<ProtectedRoute role="BRANCH_MANAGER"><BranchManagerDashboard /></ProtectedRoute>} />
      <Route path="/branch-manager/acceptance" element={<ProtectedRoute role="BRANCH_MANAGER"><Acceptance /></ProtectedRoute>} />
      <Route path="/branch-manager/sales" element={<ProtectedRoute role="BRANCH_MANAGER"><Sales /></ProtectedRoute>} />
      <Route path="/branch-manager/remaining-stock" element={<ProtectedRoute role="BRANCH_MANAGER"><RemainingStock /></ProtectedRoute>} />
      <Route path="/branch-manager/history" element={<ProtectedRoute role="BRANCH_MANAGER"><BranchManagerHistory /></ProtectedRoute>} />
      <Route path="/branch-manager/inventory" element={<ProtectedRoute role="BRANCH_MANAGER"><BranchManagerInventory /></ProtectedRoute>} />

      <Route path="/manager" element={<ProtectedRoute role="MANAGER"><ManagerDashboard /></ProtectedRoute>} />
      <Route path="/manager/warehouse-summary" element={<ProtectedRoute role="MANAGER"><WarehouseSummary /></ProtectedRoute>} />
      <Route path="/manager/branch-performance" element={<ProtectedRoute role="MANAGER"><BranchPerformance /></ProtectedRoute>} />
      <Route path="/manager/item-reports" element={<ProtectedRoute role="MANAGER"><ItemReports /></ProtectedRoute>} />
      <Route path="/manager/stock-reports" element={<ProtectedRoute role="MANAGER"><StockReports /></ProtectedRoute>} />

      <Route path="/receiver-manager" element={<ProtectedRoute role="RECEIVER_MANAGER"><ReceiverManagerDashboard /></ProtectedRoute>} />
      <Route path="/receiver-manager/add-debt" element={<ProtectedRoute role="RECEIVER_MANAGER"><AddDebt /></ProtectedRoute>} />
      <Route path="/receiver-manager/payments" element={<ProtectedRoute role="RECEIVER_MANAGER"><Payments /></ProtectedRoute>} />
      <Route path="/receiver-manager/transactions" element={<ProtectedRoute role="RECEIVER_MANAGER"><Transactions /></ProtectedRoute>} />
      <Route path="/receiver-manager/customers" element={<ProtectedRoute role="RECEIVER_MANAGER"><Customers /></ProtectedRoute>} />
    </Routes>
  )
}
