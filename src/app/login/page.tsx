'use client'

import { useState, useRef } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { login } from '@/actions/auth'

export default function LoginPage() {
  const router = useRouter()
  const recaptchaRef = useRef<ReCAPTCHA>(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setPending(true)
    setError('')

    const token = await recaptchaRef.current?.executeAsync()
    recaptchaRef.current?.reset()

    if (token) {
      formData.append('recaptchaToken', token)
    }

    const result = await login(formData)

    setPending(false)

    if (!result.success) {
      setError(result.error ?? 'Something went wrong')
      return
    }

    router.push('/dashboard')
  }

  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">

        <div>
          <h1 className="text-2xl font-bold text-white">Sign in</h1>
          <p className="text-zinc-400 text-sm mt-1">Enter your credentials to continue</p>
        </div>

        <form action={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">Username</label>
            <input
              name="username"
              type="text"
              required
              placeholder="e.g. john_doe"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">Password</label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition px-4 py-2 text-white font-medium text-sm"
          >
            {pending ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-zinc-500 text-sm text-center">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-blue-400 hover:text-blue-300 transition">
            Create one
          </Link>
        </p>

        <ReCAPTCHA
          ref={recaptchaRef}
          size="invisible"
          sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''}
          theme="dark"
        />

      </div>
    </main>
  )
}