'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/actions/auth'

const links = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/users', label: 'Users' },
  { href: '/dashboard/platforms', label: 'Platforms' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 shrink-0 min-h-screen bg-zinc-900 border-r border-zinc-800 flex flex-col px-3 py-6">
      <p className="text-zinc-500 text-xs font-semibold uppercase tracking-widest px-3 mb-4">
        Dashboard
      </p>

      <nav className="flex flex-col gap-1 flex-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname === link.href
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <form action={logout}>
        <button
          type="submit"
          className="w-full rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition text-left"
        >
          Sign out
        </button>
      </form>
    </aside>
  )
}