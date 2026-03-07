'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongoose'
import { validateCreateUser, validateUpdateUser, ValidationErrors } from '@/lib/validation'
import { createUserInDb, UsernameConflictError } from '@/lib/userService'
import User from '@/models/User'
import { UserRole } from '@/lib/roles'

export interface ActionResult {
  success: boolean
  fieldErrors?: ValidationErrors
  data?: { username: string; password: string }
}

export async function createUser(formData: FormData): Promise<ActionResult> {
  try {
    const session = await auth()
    if (session?.user?.role !== 'admin') return { success: false, fieldErrors: { username: 'Unauthorized' } }

    const raw = {
      username: formData.get('username'),
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      password: formData.get('password'),
      role: formData.get('role'),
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
        role: data.role as UserRole,
      })
    } catch (error) {
      if (error instanceof UsernameConflictError) {
        return { success: false, fieldErrors: { username: error.message } }
      }
      throw error
    }

    revalidatePath('/dashboard/users')

    return {
      success: true,
      data: { username: data.username, password: data.password },
    }
  } catch (error) {
    console.error('Create User Error:', error)
    return { success: false, fieldErrors: { username: 'Internal Server Error' } }
  }
}

export async function updateUser(id: string, formData: FormData): Promise<ActionResult> {
  try {
    const session = await auth()
    if (session?.user?.role !== 'admin') return { success: false, fieldErrors: { username: 'Unauthorized' } }

    const raw = {
      username: formData.get('username'),
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      password: formData.get('password'),
      role: formData.get('role'),
    }

    const errors = validateUpdateUser(raw)
    if (errors) return { success: false, fieldErrors: errors }

    const data = raw as Record<string, string>

    await connectDB()

    const existing = await User.findOne({ username: data.username, _id: { $ne: id } })
    if (existing) {
      return { success: false, fieldErrors: { username: 'Username already taken' } }
    }

    const update: Partial<{
      username: string
      firstName: string
      lastName: string
      password: string
      role: UserRole
    }> = {
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role as UserRole,
    }

    if (data.password && data.password.length > 0) {
      update.password = data.password
    }

    await User.findOneAndUpdate({ _id: id }, update)
    revalidatePath('/dashboard/users')

    return { success: true }
  } catch (error) {
    console.error('Update User Error:', error)
    return { success: false, fieldErrors: { username: 'Internal Server Error' } }
  }
}

export async function deleteUser(id: string): Promise<void> {
  try {
    const session = await auth()
    if (session?.user?.role !== 'admin') return

    await connectDB()
    await User.findByIdAndDelete(id)
    revalidatePath('/dashboard/users')
  } catch (error) {
    console.error('Delete User Error:', error)
  }
}