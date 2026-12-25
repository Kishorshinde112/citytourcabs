'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@payloadcms/ui'
import {
  Car,
  ExternalLink,
  FileText,
  HardDrive,
  HelpCircle,
  Image,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Navigation,
  Settings,
  Shuffle,
  UserCircle,
  Users,
  X,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ size?: number }>
  badge?: number
}

export const AdminNav: React.FC = () => {
  const pathname = usePathname() || ''
  const { user } = useAuth()
  const isAdmin = (user as { role?: string } | null)?.role === 'admin'
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pending, setPending] = useState(0)

  useEffect(() => {
    // Earlier versions kept the session token here, where any script on the page could read it.
    localStorage.removeItem('payload-token')
    localStorage.removeItem('adminToken')
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    if (!user) return
    fetch('/api/bookings?status=Pending&limit=1', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => typeof data?.totalDocs === 'number' && setPending(data.totalDocs))
      .catch(() => {})
  }, [pathname, user])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const groups: { title?: string; items: NavItem[] }[] = [
    {
      items: [
        { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { label: 'Leads & bookings', href: '/admin/collections/bookings', icon: Inbox, badge: pending },
      ],
    },
    // Staff accounts can only work with leads, so they are not shown screens they cannot save.
    ...(isAdmin
      ? [
          {
            title: 'Website content',
            items: [
              { label: 'Tour packages', href: '/admin/collections/tours', icon: MapPin },
              { label: 'Pages', href: '/admin/collections/pages', icon: FileText },
              { label: 'Fleet', href: '/admin/collections/fleet', icon: Car },
              { label: 'Gallery', href: '/admin/collections/gallery', icon: Image },
              { label: 'Testimonials', href: '/admin/collections/testimonials', icon: MessageSquare },
              { label: 'FAQs', href: '/admin/collections/faqs', icon: HelpCircle },
              { label: 'Media library', href: '/admin/collections/media', icon: HardDrive },
            ],
          },
          {
            title: 'Settings',
            items: [
              { label: 'Site settings', href: '/admin/globals/site-settings', icon: Settings },
              { label: 'Menu links', href: '/admin/globals/navigation', icon: Navigation },
              { label: 'Footer links', href: '/admin/globals/footer', icon: Layers },
              { label: 'Users', href: '/admin/collections/users', icon: Users },
              { label: 'Redirects', href: '/admin/collections/redirects', icon: Shuffle },
            ],
          },
        ]
      : []),
  ]

  const isActive = (href: string) =>
    pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`))

  return (
    <>
      <button
        type="button"
        className="ctc-nav-toggle"
        onClick={() => setMobileOpen((open) => !open)}
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
        aria-controls="ctc-nav"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      {mobileOpen && <div className="ctc-nav-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside id="ctc-nav" className={`ctc-nav${mobileOpen ? ' ctc-nav--open' : ''}`} aria-label="Admin menu">
        <Link href="/admin" className="ctc-nav__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/optimized/logo-128.webp" alt="" width={34} height={34} />
          <span>
            City Tour Cabs
            <small>Admin</small>
          </span>
        </Link>

        <nav className="ctc-nav__body">
          {groups.map((group, i) => (
            <div key={group.title || i} className="ctc-nav__group">
              {group.title && <div className="ctc-nav__title">{group.title}</div>}
              {group.items.map(({ label, href, icon: ItemIcon, badge }) => (
                <Link
                  key={href}
                  href={href}
                  className="ctc-nav__link"
                  aria-current={isActive(href) ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  <ItemIcon size={17} />
                  <span>{label}</span>
                  {badge ? (
                    <span className="ctc-nav__badge" title={`${badge} pending`}>
                      {badge}
                    </span>
                  ) : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="ctc-nav__foot">
          <a href="/" target="_blank" rel="noopener noreferrer" className="ctc-nav__link">
            <ExternalLink size={17} />
            <span>View website</span>
          </a>
          <Link href="/admin/account" className="ctc-nav__link" aria-current={isActive('/admin/account') ? 'page' : undefined}>
            <UserCircle size={17} />
            <span>My account</span>
          </Link>
          <Link href="/admin/logout" className="ctc-nav__link">
            <LogOut size={17} />
            <span>Log out</span>
          </Link>
        </div>
      </aside>
    </>
  )
}

export default AdminNav
