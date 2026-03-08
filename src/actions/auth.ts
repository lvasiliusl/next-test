'use server'

import { signIn, signOut } from '@/lib/auth'
import { AuthError } from 'next-auth'
import { validateCreateUser } from '@/lib/validation'
import { ValidationErrors } from '@/lib/validation'
import { createUserInDb, UsernameConflictError } from '@/lib/userService'
import { verifyRecaptcha } from '@/lib/recaptcha'

export interface LoginResult {
  success: boolean
  error?: string
}

export interface RegisterResult {
  success: boolean
  fieldErrors?: ValidationErrors
  error?: string
}

export async function login(formData: FormData): Promise<LoginResult> {
  const recaptchaToken = formData.get('recaptchaToken') as string
  const isHuman = await verifyRecaptcha(recaptchaToken)
  if (!isHuman) {
    return { success: false, error: 'reCAPTCHA verification failed. Are you a bot?' }
  }

  try {
    await signIn('credentials', {
      username: formData.get('username'),
      password: formData.get('password'),
      redirect: false,
    })
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: 'Invalid username or password' }
    }
    throw error
  }
}

export async function register(formData: FormData): Promise<RegisterResult> {
  const recaptchaToken = formData.get('recaptchaToken') as string
  const isHuman = await verifyRecaptcha(recaptchaToken)
  if (!isHuman) {
    return { success: false, error: 'reCAPTCHA verification failed. Are you a bot?' }
  }

  const raw = {
    username: formData.get('username'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    password: formData.get('password'),
    role: 'user',
  }

  const errors = validateCreateUser(raw)
  if (errors) return { success: false, fieldErrors: errors }

  const data = raw as Record<string, string>

  try {
    await createUserInDb({
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      password: data.password,
    })
  } catch (error) {
    if (error instanceof UsernameConflictError) {
      return { success: false, fieldErrors: { username: error.message } }
    }
    throw error
  }

  return { success: true }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: '/' })
}