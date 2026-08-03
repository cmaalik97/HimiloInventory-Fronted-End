import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout({ role, title, subtitle, userName, userInitial, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()

  const resolvedName = userName || user?.name || 'User'
  const resolvedInitial = userInitial || resolvedName.charAt(0).toUpperCase()

  return (
    <div className="min-h-screen flex bg-[#faf7f6] dark:bg-himilo-950">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 min-w-0">
        <Topbar
          title={title}
          subtitle={subtitle}
          userName={resolvedName}
          userInitial={resolvedInitial}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="p-4 md:p-8 space-y-5 md:space-y-6">{children}</main>
      </div>
    </div>
  )
}
