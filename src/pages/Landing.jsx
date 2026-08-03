import { Link } from 'react-router-dom'
import {
  MdInventory2,
  MdStorefront,
  MdSupervisorAccount,
  MdBarChart,
  MdPayments,
  MdArrowForward,
} from 'react-icons/md'
import TopNav from '../components/TopNav'

const roles = [
  {
    key: 'admin',
    name: 'Admin',
    icon: MdSupervisorAccount,
    desc: 'Creates accounts, manages branches, and sees every report across the warehouse.',
  },
  {
    key: 'stocker',
    name: 'Stocker',
    icon: MdInventory2,
    desc: 'Logs new stock, records lot numbers, and moves items out of the warehouse.',
  },
  {
    key: 'branch-manager',
    name: 'Branch Manager',
    icon: MdStorefront,
    desc: 'Accepts stock into a branch and records what goes out to customers.',
  },
  {
    key: 'manager',
    name: 'Manager',
    icon: MdBarChart,
    desc: 'Reads warehouse, branch, and item performance company-wide.',
  },
  {
    key: 'receiver-manager',
    name: 'Receipt Manager',
    icon: MdPayments,
    desc: 'Collects customer payments and keeps the outstanding-debt picture current.',
  },
]

export default function Landing() {
  return (
    <div className="bg-[#faf7f6] dark:bg-himilo-950 text-himilo-950 dark:text-white/90 min-h-screen">
      <TopNav />

      {/* Hero */}
      <section className="relative overflow-hidden bg-himilo-950 text-white px-5 md:px-16 pt-12 md:pt-16 pb-16 md:pb-20 rounded-b-[2rem] md:rounded-b-[3rem]">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07] font-mono text-xs leading-loose select-none pointer-events-none"
        >
          <div className="whitespace-nowrap -rotate-6 -translate-x-10 translate-y-6">
            KITKO-L1 &nbsp; KITKO-L2 &nbsp; KITKO-L3 &nbsp; STK-01 &nbsp; STK-03 &nbsp; LOT-2941 &nbsp; LOT-3110 &nbsp; STK-01
            &nbsp; KITKO-L1 &nbsp; KITKO-L2
          </div>
        </div>

        <div className="relative max-w-2xl">
          <p className="text-sky-400 text-xs tracking-[0.25em] uppercase font-semibold mb-4">
            Wholesale &amp; Branch Inventory
          </p>
          <h1 className="font-display text-3xl md:text-5xl leading-[1.15]">
            One lot, tracked from the warehouse floor to the customer's receipt.
          </h1>
          <p className="normal-case font-body text-white/60 text-base mt-5 max-w-lg">
            Himilo WareHouse gives every stocker, branch manager, and manager the same picture of stock —
            by lot number, by location, by branch — so nothing goes missing between the yard and the sale.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-8">
            <Link
              to="/signin"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors"
            >
              Sign in to your dashboard
              <MdArrowForward size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="px-5 md:px-16 py-16 md:py-24">
        <p className="text-sky-600 text-xs tracking-[0.25em] uppercase font-semibold mb-2">Five roles</p>
        <h2 className="font-display text-xl md:text-3xl mb-8 md:mb-10">Every desk sees only what it needs</h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
          {roles.map(({ key, name, icon: Icon, desc }) => (
            <div key={key} className="bg-white dark:bg-himilo-900 rounded-card shadow-card p-6">
              <div className="w-11 h-11 rounded-full bg-himilo-500/10 text-himilo-500 flex items-center justify-center mb-4">
                <Icon size={20} />
              </div>
              <p className="font-display text-base">{name}</p>
              <p className="normal-case text-sm text-himilo-950/55 mt-2 leading-snug">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="px-5 md:px-16 py-8 border-t border-himilo-950/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        <p className="text-xs text-himilo-950/40">© {new Date().getFullYear()} Himilo WareHouse</p>
        <p className="text-xs text-himilo-950/40">Built for wholesale &amp; branch inventory</p>
      </footer>
    </div>
  )
}
