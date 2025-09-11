'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, Tags, Utensils, Sun, Moon } from 'lucide-react'

export default function Sidebar({ mobileOpen = false, setMobileOpen = () => {} }) {
  const pathname = usePathname()

  const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutGrid },
    { href: '/categories', label: 'Categories', icon: Tags },
    { href: '/menu-items', label: 'Menu Items', icon: Utensils },
  ]

  return (
    <>
    <aside className="hidden md:flex md:w-64 md:flex-col bg-white dark:bg-[#0b0f19] border-r border-gray-200 dark:border-gray-800 min-h-screen">
      <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-800">
        <span className="font-semibold text-gray-900 dark:text-gray-100">Admin</span>
        <button
          onClick={() => {
            const root = document.documentElement
            root.classList.toggle('dark')
            const isDark = root.classList.contains('dark')
            localStorage.setItem('dashTheme', isDark ? 'dark' : 'light')
          }}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          aria-label="Toggle theme"
        >
          {typeof window !== 'undefined' && document.documentElement.classList.contains('dark') ? (
            <Sun className="w-4 h-4 text-gray-700 dark:text-gray-200" />
          ) : (
            <Moon className="w-4 h-4 text-gray-700 dark:text-gray-200" />
          )}
        </button>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-900'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
    {/* Mobile Drawer */}
    {mobileOpen && (
      <div className="fixed inset-0 z-40 md:hidden">
        <div
          className="absolute inset-0 bg-black/40"
          onClick={() => setMobileOpen(false)}
        />
        <div className="absolute inset-y-0 left-0 w-72 bg-white dark:bg-[#0b0f19] border-r border-gray-200 dark:border-gray-800 p-3 flex flex-col">
          <div className="h-14 flex items-center justify-between px-2 border-b border-gray-200 dark:border-gray-800">
            <span className="font-semibold text-gray-900 dark:text-gray-100">Admin</span>
            <button
              onClick={() => setMobileOpen(false)}
              className="px-2 py-1 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >Close</button>
          </div>
          <nav className="flex-1 p-1 space-y-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? 'bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-900'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    )}
    </>
  )
}


