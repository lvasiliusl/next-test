'use client'

import { useState, useRef } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { register } from '@/actions/auth'
import { ValidationErrors } from '@/lib/validation'

export default function RegisterPage() {
  const router = useRouter()
  const recaptchaRef = useRef<ReCAPTCHA>(null)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setPending(true)
    setFieldErrors({})
    setError('')

    const token = await recaptchaRef.current?.executeAsync()
    recaptchaRef.current?.reset()

    if (token) {
      formData.append('recaptchaToken', token)
    }

    const result = await register(formData)

    setPending(false)

    if (!result.success) {
      if (result.fieldErrors) setFieldErrors(result.fieldErrors)
      if (result.error) setError(result.error)
      return
    }

    router.push('/login')
  }

  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">

        <div>
          <h1 className="text-2xl font-bold text-white">Create account</h1>
          <p className="text-zinc-400 text-sm mt-1">Fill in the details to register</p>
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
            {fieldErrors.username && (
              <p className="text-red-400 text-xs">{fieldErrors.username}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">First Name</label>
            <input
              name="firstName"
              type="text"
              required
              placeholder="John"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
            {fieldErrors.firstName && (
              <p className="text-red-400 text-xs">{fieldErrors.firstName}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">Last Name</label>
            <input
              name="lastName"
              type="text"
              required
              placeholder="Doe"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
            {fieldErrors.lastName && (
              <p className="text-red-400 text-xs">{fieldErrors.lastName}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">Password</label>
            <input
              name="password"
              type="password"
              required
              placeholder="Min 8 characters"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
            {fieldErrors.password && (
              <p className="text-red-400 text-xs">{fieldErrors.password}</p>
            )}
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition px-4 py-2 text-white font-medium text-sm"
          >
            {pending ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-zinc-500 text-sm text-center">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 transition">
            Sign in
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
