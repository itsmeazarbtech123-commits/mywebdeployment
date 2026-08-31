'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import {
  ShoppingCart, Search, Heart, User, Menu, X, ChevronDown,
  Package, LogOut, LayoutDashboard, Fish, Bell, MapPin
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'

const NAV_LINKS = [
  { label: 'Shop', href: '/shop' },
  { label: 'Fresh Today', href: '/shop?filter=fresh' },
  { label: 'Bestsellers', href: '/shop?filter=bestseller' },
  { label: 'Deals', href: '/shop?filter=deals' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session } = useSession()
  const { itemCount } = useCart()
  const { wishlistIds } = useWishlist()

  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const userMenuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setUserMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/shop?q=${encodeURIComponent(query.trim())}`)
      setSearchOpen(false)
      setQuery('')
    }
  }

  const isAdmin = (session?.user as any)?.role === 'ADMIN' || (session?.user as any)?.role === 'MANAGER'

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          height: 'var(--nav-height)',
          background: scrolled ? 'rgba(255,255,255,0.97)' : 'white',
          borderBottom: '1px solid var(--border)',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          boxShadow: scrolled ? 'var(--shadow-md)' : 'none',
          transition: 'var(--transition)',
        }}
      >
        <div className="container" style={{ height: '100%', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
              borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Fish size={20} color="white" />
            </div>
            <span style={{
              fontWeight: 800,
              fontSize: '1.25rem',
              background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              OceanFresh
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: 'flex', gap: '0.25rem', flex: 1 }} className="desktop-nav">
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  padding: '0.375rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: pathname === link.href ? 'var(--primary)' : 'var(--text-secondary)',
                  background: pathname === link.href ? 'var(--primary-50)' : 'transparent',
                  transition: 'var(--transition)',
                }}
                onMouseEnter={e => { if (pathname !== link.href) (e.currentTarget as HTMLElement).style.background = 'var(--gray-100)' }}
                onMouseLeave={e => { if (pathname !== link.href) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            {/* Search */}
            {searchOpen ? (
              <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  ref={searchRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search seafood..."
                  className="form-input"
                  style={{ width: 200, padding: '0.4rem 0.75rem', fontSize: '0.875rem' }}
                />
                <button type="button" onClick={() => setSearchOpen(false)} className="btn btn-ghost btn-icon">
                  <X size={18} />
                </button>
              </form>
            ) : (
              <button onClick={() => setSearchOpen(true)} className="btn btn-ghost btn-icon" aria-label="Search">
                <Search size={20} />
              </button>
            )}

            {/* Wishlist */}
            <Link href="/wishlist" className="btn btn-ghost btn-icon" style={{ position: 'relative' }} aria-label="Wishlist">
              <Heart size={20} />
              {wishlistIds.size > 0 && (
                <span style={{
                  position: 'absolute', top: 2, right: 2,
                  width: 16, height: 16, borderRadius: '50%',
                  background: 'var(--danger)', color: 'white',
                  fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {wishlistIds.size > 9 ? '9+' : wishlistIds.size}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link href="/cart" className="btn btn-ghost btn-icon" style={{ position: 'relative' }} aria-label="Cart">
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span style={{
                  position: 'absolute', top: 2, right: 2,
                  width: 18, height: 18, borderRadius: '50%',
                  background: 'var(--primary)', color: 'white',
                  fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {session ? (
              <div ref={userMenuRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenuOpen(o => !o)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.375rem',
                    padding: '0.375rem 0.75rem',
                    background: userMenuOpen ? 'var(--primary-50)' : 'var(--gray-100)',
                    border: 'none', borderRadius: 'var(--radius-md)',
                    cursor: 'pointer', transition: 'var(--transition)',
                    fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)',
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                    fontSize: '0.75rem', fontWeight: 700,
                  }}>
                    {session.user?.name?.[0]?.toUpperCase() ?? 'U'}
                  </div>
                  <span className="desktop-nav">{session.user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} style={{ transform: userMenuOpen ? 'rotate(180deg)' : 'none', transition: 'var(--transition)' }} />
                </button>

                {userMenuOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0, minWidth: 200,
                    background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-xl)', padding: '0.5rem', zIndex: 100,
                  }}>
                    <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border)', marginBottom: '0.25rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{session.user?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{session.user?.email}</div>
                    </div>
                    {[
                      { href: '/profile', icon: User, label: 'My Profile' },
                      { href: '/orders', icon: Package, label: 'My Orders' },
                      { href: '/wishlist', icon: Heart, label: 'Wishlist' },
                    ].map(({ href, icon: Icon, label }) => (
                      <Link
                        key={href}
                        href={href}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.625rem',
                          padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)',
                          fontSize: '0.875rem', color: 'var(--text-secondary)',
                          transition: 'var(--transition)',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--gray-50)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)' }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)' }}
                      >
                        <Icon size={16} />
                        {label}
                      </Link>
                    ))}
                    {isAdmin && (
                      <Link
                        href="/admin"
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.625rem',
                          padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)',
                          fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600,
                          transition: 'var(--transition)',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--primary-50)' }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                      >
                        <LayoutDashboard size={16} />
                        Admin Dashboard
                      </Link>
                    )}
                    <div style={{ borderTop: '1px solid var(--border)', marginTop: '0.25rem', paddingTop: '0.25rem' }}>
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.625rem',
                          padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)',
                          fontSize: '0.875rem', color: 'var(--danger)', width: '100%',
                          transition: 'var(--transition)', background: 'transparent', border: 'none', cursor: 'pointer',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--danger-light)' }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm">
                Sign In
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              className="btn btn-ghost btn-icon mobile-menu-btn"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 999,
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(2px)',
          }}
          onClick={() => setMenuOpen(false)}
        >
          <div
            style={{
              position: 'absolute', top: 'var(--nav-height)', left: 0, right: 0,
              background: 'white', padding: '1rem',
              boxShadow: 'var(--shadow-xl)',
              borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
              maxHeight: 'calc(100vh - var(--nav-height))',
              overflowY: 'auto',
            }}
            onClick={e => e.stopPropagation()}
          >
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search seafood..."
                className="form-input"
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <Search size={16} />
              </button>
            </form>
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: 'block', padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)', fontWeight: 500,
                  color: pathname === link.href ? 'var(--primary)' : 'var(--text-secondary)',
                  background: pathname === link.href ? 'var(--primary-50)' : 'transparent',
                  marginBottom: '0.25rem',
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
