'use client'

import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

export interface CartItem {
  id: string
  productId: string
  variantId?: string | null
  cleaningOptionId?: string | null
  quantity: number
  product: {
    id: string
    name: string
    slug: string
    basePrice: number
    mrp: number
    discount: number
    unit: string
    images?: { url: string; isPrimary?: boolean }[]
  }
  variant?: { id: string; name: string; price: number } | null
  cleaningOption?: { id: string; name: string; additionalCost: number } | null
}

interface CartState {
  items: CartItem[]
  couponCode: string | null
  couponDiscount: number
  loading: boolean
}

type CartAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CART'; payload: CartItem[] }
  | { type: 'SET_COUPON'; payload: { code: string; discount: number } | null }
  | { type: 'CLEAR' }

const GUEST_CART_KEY = 'oceanfresh_guest_cart'

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload }
    case 'SET_CART':    return { ...state, items: action.payload, loading: false }
    case 'SET_COUPON':
      return {
        ...state,
        couponCode: action.payload?.code ?? null,
        couponDiscount: action.payload?.discount ?? 0,
      }
    case 'CLEAR': return { ...state, items: [], couponCode: null, couponDiscount: 0 }
    default: return state
  }
}

interface CartContextValue {
  items: CartItem[]
  couponCode: string | null
  couponDiscount: number
  loading: boolean
  itemCount: number
  subtotal: number
  addItem: (productId: string, quantity?: number, variantId?: string, cleaningOptionId?: string) => Promise<void>
  updateItem: (itemId: string, quantity: number) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  applyCoupon: (code: string) => Promise<void>
  removeCoupon: () => Promise<void>
  clearCart: () => void
  refreshCart: () => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    couponCode: null,
    couponDiscount: 0,
    loading: false,
  })

  // Load from localStorage for guest
  const loadLocalCart = (): CartItem[] => {
    try {
      const saved = localStorage.getItem(GUEST_CART_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  }

  const saveLocalCart = (items: CartItem[]) => {
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
    } catch {
      // ignore
    }
  }

  const refreshCart = async () => {
    if (status === 'loading') return
    if (!session) {
      const local = loadLocalCart()
      dispatch({ type: 'SET_CART', payload: local })
      return
    }

    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const res = await fetch('/api/cart')
      if (res.ok) {
        const json = await res.json()
        const data = json.data ?? json
        dispatch({ type: 'SET_CART', payload: data.items ?? [] })
        if (data.coupon) {
          dispatch({ type: 'SET_COUPON', payload: { code: data.coupon.code, discount: data.discount ?? 0 } })
        }
      }
    } catch {
      // fallback
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  useEffect(() => {
    refreshCart()
  }, [session, status])

  const addItem = async (productId: string, quantity = 1, variantId?: string, cleaningOptionId?: string) => {
    if (!session) {
      // Guest cart support
      try {
        const res = await fetch(`/api/products/${productId}`)
        const json = await res.json()
        const product = json.data ?? json
        if (!product || !product.id) {
          toast.error('Product not found')
          return
        }

        const localItems = loadLocalCart()
        const variant = variantId ? product.variants?.find((v: any) => v.id === variantId) : null
        const cleaning = cleaningOptionId ? product.cleaningOpts?.find((c: any) => c.id === cleaningOptionId) : null

        const existingIndex = localItems.findIndex(
          i => i.productId === productId &&
               (i.variantId || null) === (variantId || null) &&
               (i.cleaningOptionId || null) === (cleaningOptionId || null)
        )

        if (existingIndex > -1) {
          localItems[existingIndex].quantity += quantity
        } else {
          localItems.push({
            id: `guest_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
            productId,
            variantId: variantId || null,
            cleaningOptionId: cleaningOptionId || null,
            quantity,
            product: {
              id: product.id,
              name: product.name,
              slug: product.slug,
              basePrice: product.basePrice,
              mrp: product.mrp,
              discount: product.discount,
              unit: product.unit,
              images: product.images || [],
            },
            variant: variant ? { id: variant.id, name: variant.name, price: variant.price } : null,
            cleaningOption: cleaning ? { id: cleaning.id, name: cleaning.name, additionalCost: cleaning.additionalCost } : null,
          })
        }

        saveLocalCart(localItems)
        dispatch({ type: 'SET_CART', payload: [...localItems] })
        toast.success('Added to cart! 🛒')
      } catch (e) {
        toast.error('Failed to add item to cart')
      }
      return
    }

    // Signed in user
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity, variantId, cleaningOptionId }),
      })
      if (res.ok) {
        await refreshCart()
        toast.success('Added to cart! 🛒')
      } else {
        const err = await res.json()
        toast.error(err.error ?? 'Failed to add to cart')
      }
    } catch {
      toast.error('Failed to add to cart')
    }
  }

  const updateItem = async (itemId: string, quantity: number) => {
    if (!session) {
      let localItems = loadLocalCart()
      if (quantity <= 0) {
        localItems = localItems.filter(i => i.id !== itemId)
      } else {
        const item = localItems.find(i => i.id === itemId)
        if (item) item.quantity = quantity
      }
      saveLocalCart(localItems)
      dispatch({ type: 'SET_CART', payload: [...localItems] })
      return
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_qty', cartItemId: itemId, quantity }),
      })
      if (res.ok) await refreshCart()
    } catch {
      // ignore
    }
  }

  const removeItem = async (itemId: string) => {
    if (!session) {
      const localItems = loadLocalCart().filter(i => i.id !== itemId)
      saveLocalCart(localItems)
      dispatch({ type: 'SET_CART', payload: [...localItems] })
      toast.success('Removed from cart')
      return
    }

    try {
      const res = await fetch(`/api/cart?itemId=${itemId}`, { method: 'DELETE' })
      if (res.ok) {
        await refreshCart()
        toast.success('Removed from cart')
      }
    } catch {
      // ignore
    }
  }

  const applyCoupon = async (code: string) => {
    if (!session) {
      if (code.toUpperCase() === 'FRESH10') {
        dispatch({ type: 'SET_COUPON', payload: { code: 'FRESH10', discount: 10 } })
        toast.success('Coupon FRESH10 applied!')
      } else if (code.toUpperCase() === 'WELCOME100') {
        dispatch({ type: 'SET_COUPON', payload: { code: 'WELCOME100', discount: 100 } })
        toast.success('Coupon WELCOME100 applied!')
      } else {
        toast.error('Please sign in to validate custom coupons')
      }
      return
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'apply_coupon', couponCode: code }),
      })
      const json = await res.json()
      if (res.ok) {
        const data = json.data ?? json
        dispatch({ type: 'SET_COUPON', payload: { code, discount: data.discount ?? 0 } })
        toast.success('Coupon applied!')
        await refreshCart()
      } else {
        toast.error(json.error ?? 'Invalid coupon')
      }
    } catch {
      toast.error('Failed to apply coupon')
    }
  }

  const removeCoupon = async () => {
    if (!session) {
      dispatch({ type: 'SET_COUPON', payload: null })
      return
    }
    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove_coupon' }),
      })
      if (res.ok) {
        dispatch({ type: 'SET_COUPON', payload: null })
        await refreshCart()
      }
    } catch {
      // ignore
    }
  }

  const clearCart = () => {
    if (!session) {
      saveLocalCart([])
    }
    dispatch({ type: 'CLEAR' })
  }

  const subtotal = state.items.reduce((sum, item) => {
    const price = item.variant?.price ?? item.product.basePrice
    const cleaning = item.cleaningOption?.additionalCost ?? 0
    return sum + (price + cleaning) * item.quantity
  }, 0)

  return (
    <CartContext.Provider value={{
      items: state.items,
      couponCode: state.couponCode,
      couponDiscount: state.couponDiscount,
      loading: state.loading,
      itemCount: state.items.reduce((s, i) => s + i.quantity, 0),
      subtotal,
      addItem,
      updateItem,
      removeItem,
      applyCoupon,
      removeCoupon,
      clearCart,
      refreshCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
