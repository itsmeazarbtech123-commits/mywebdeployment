'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Fish, Eye, EyeOff, Mail, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('All fields are required'); return }
    setLoading(true)
    const result = await signIn('credentials', {
      email, password, redirect: false, callbackUrl,
    })
    setLoading(false)
    if (result?.error) {
      setError(result.error === 'CredentialsSignin' ? 'Invalid email or password' : result.error)
    } else {
      toast.success('Welcome back! 🎉')
      router.push(callbackUrl)
      router.refresh()
    }
  }

  return (
    <div style={{
      width: '100%', maxWidth: 420,
      background: 'white',
      borderRadius: 'var(--radius-xl)',
      boxShadow: 'var(--shadow-xl)',
      padding: '2.5rem',
      border: '1px solid var(--border)',
    }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{
          width: 52, height: 52,
          background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
          borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 0.875rem',
        }}>
          <Fish size={28} color="white" />
        </div>
        <h1 style={{ fontSize: '1.625rem', fontWeight: 800, marginBottom: '0.25rem' }}>Welcome back</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Sign in to your OceanFresh account</p>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: 'var(--danger-light)', border: '1px solid var(--danger)',
          borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
          color: '#991b1b', fontSize: '0.875rem', marginBottom: '1.25rem',
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="email">Email address</label>
          <div style={{ position: 'relative' }}>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="form-input"
              style={{ paddingLeft: '2.5rem' }}
              required
              autoComplete="email"
            />
            <Mail size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="form-label" htmlFor="password">Password</label>
            <Link href="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
              Forgot password?
            </Link>
          </div>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Your password"
              className="form-input"
              style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
              required
              autoComplete="current-password"
            />
            <Lock size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <button
              type="button"
              onClick={() => setShowPw(s => !s)}
              style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem', fontSize: '1rem' }}
        >
          {loading ? <span className="spinner" /> : 'Sign In'}
        </button>
      </form>

      {/* Demo Accounts Quick Login */}
      <div style={{ marginTop: '1.25rem', padding: '0.875rem', background: 'var(--primary-50)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--primary-light)' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
          ⚡ One-Click Demo Logins
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => {
              setEmail('demo@customer.com')
              setPassword('Demo@123')
            }}
            className="btn btn-sm"
            style={{ background: 'white', color: 'var(--primary-dark)', border: '1px solid var(--border)', fontSize: '0.75rem', fontWeight: 600 }}
          >
            👤 Customer Demo
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@oceanfresh.com')
              setPassword('Admin@123456')
            }}
            className="btn btn-sm"
            style={{ background: 'white', color: 'var(--primary-dark)', border: '1px solid var(--border)', fontSize: '0.75rem', fontWeight: 600 }}
          >
            🛡️ Admin Demo
          </button>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>or</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Create one free →
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(160deg, #f0f9ff 0%, #e0f2fe 100%)',
      padding: '2rem 1rem',
    }}>
      <Suspense fallback={<div className="skeleton" style={{ width: 420, height: 480, borderRadius: 'var(--radius-xl)' }} />}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
