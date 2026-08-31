'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

export interface WishlistItem {
  id: string
  productId: string
  product: {
    id: string
    name: string
    slug: string
    basePrice: number
    mrp: number
    unit: string
    category?: { name: string }
    images?: { url: string; isPrimary?: boolean }[]
  }
}

interface WishlistContextValue {
  items: WishlistItem[]
  wishlistIds: Set<string>
  loading: boolean
  toggle: (productId: string) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  isWishlisted: (productId: string) => boolean
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const [items, setItems] = useState<WishlistItem[]>([])
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  const fetchWishlist = async () => {
    if (!session) {
      setItems([])
      setWishlistIds(new Set())
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/wishlist')
      const data = await res.json()
      if (res.ok && data.items) {
        setItems(data.items)
        setWishlistIds(new Set(data.items.map((i: any) => i.productId)))
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWishlist()
  }, [session])

  const toggle = async (productId: string) => {
    if (!session) {
      toast.error('Please log in')
      return
    }
    const wasWishlisted = wishlistIds.has(productId)
    setWishlistIds((prev) => {
      const next = new Set(prev)
      wasWishlisted ? next.delete(productId) : next.add(productId)
      return next
    })

    const res = await fetch('/api/wishlist', {
      method: wasWishlisted ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    })

    if (!res.ok) {
      setWishlistIds((prev) => {
        const next = new Set(prev)
        wasWishlisted ? next.add(productId) : next.delete(productId)
        return next
      })
      toast.error('Failed to update wishlist')
    } else {
      toast.success(wasWishlisted ? 'Removed from wishlist' : 'Added to wishlist ❤️')
      fetchWishlist()
    }
  }

  const removeItem = async (productId: string) => {
    await toggle(productId)
  }

  return (
    <WishlistContext.Provider
      value={{
        items,
        wishlistIds,
        loading,
        toggle,
        removeItem,
        isWishlisted: (id) => wishlistIds.has(id),
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
