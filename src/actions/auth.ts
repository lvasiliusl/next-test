'use server'

import { signIn, signOut } from '@/lib/auth'
import { AuthError } from 'next-auth'
import { connectDB } from '@/lib/mongoose'
import { validateCreateUser } from '@/lib/validation'
import { ValidationErrors } from '@/lib/validation'
import User from '@/models/User'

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
  const raw = {
    username: formData.get('username'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    password: formData.get('password'),
    role: 'user',
  }

  const errors = validateCreateUser(raw)
  if (errors) {
    return { success: false, fieldErrors: errors }
  }

  const data = raw as Record<string, string>

  await connectDB()

  const existing = await User.findOne({ username: data.username })
  if (existing) {
    return { success: false, fieldErrors: { username: 'Username already taken' } }
  }

  const user = new User({
    username: data.username,
    firstName: data.firstName,
    lastName: data.lastName,
    password: data.password,
    role: 'user',
  })
  await user.save()

  return { success: true }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: '/login' })
}