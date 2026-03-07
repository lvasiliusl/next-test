import validator from 'validator'
import { ROLES } from '@/lib/roles'

export interface ValidationErrors {
  username?: string
  firstName?: string
  lastName?: string
  password?: string
  role?: string
}

export interface PlatformValidationErrors {
  name?: string
  icon?: string
}

const userRules = {
  username: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(value))
      return 'Username is required'
    if (!validator.isLength(value, { min: 3, max: 32 }))
      return 'Username must be between 3 and 32 characters'
    if (!/^[a-zA-Z0-9_]+$/.test(value))
      return 'Username can only contain letters, numbers and underscores'
  },

  firstName: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(validator.trim(value)))
      return 'First name is required'
    if (!validator.isLength(value, { min: 1, max: 64 }))
      return 'First name is too long'
    if (!validator.isAlpha(validator.trim(value), 'en-US', { ignore: " -'" }))
      return 'First name can only contain letters'
  },

  lastName: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(validator.trim(value)))
      return 'Last name is required'
    if (!validator.isLength(value, { min: 1, max: 64 }))
      return 'Last name is too long'
    if (!validator.isAlpha(validator.trim(value), 'en-US', { ignore: " -'" }))
      return 'Last name can only contain letters'
  },

  password: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(value))
      return 'Password is required'
    if (!validator.isLength(value, { min: 8, max: 128 }))
      return 'Password must be between 8 and 128 characters'
    if (!validator.isStrongPassword(value, { minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 0 }))
      return 'Password must contain uppercase, lowercase and a number'
  },

  passwordOptional: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(value)) return
    if (!validator.isLength(value, { min: 8, max: 128 }))
      return 'Password must be between 8 and 128 characters'
    if (!validator.isStrongPassword(value, { minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 0 }))
      return 'Password must contain uppercase, lowercase and a number'
  },

  role: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(value))
      return 'Role is required'
    if (!validator.isIn(value, [ROLES.ADMIN, ROLES.USER]))
      return 'Role must be either admin or user'
  },
}

const platformRules = {
  name: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(validator.trim(value)))
      return 'Name is required'
    if (!validator.isLength(value.trim(), { min: 1, max: 64 }))
      return 'Name is too long'
  },

  icon: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(validator.trim(value)))
      return 'Icon is required'
  },
}

export function validateCreateUser(data: {
  username: unknown
  firstName: unknown
  lastName: unknown
  password: unknown
  role: unknown
}): ValidationErrors | null {
  const errors: ValidationErrors = {
    username: userRules.username(data.username),
    firstName: userRules.firstName(data.firstName),
    lastName: userRules.lastName(data.lastName),
    password: userRules.password(data.password),
    role: userRules.role(data.role),
  }
  const hasErrors = Object.values(errors).some(Boolean)
  return hasErrors ? errors : null
}

export function validateUpdateUser(data: {
  username: unknown
  firstName: unknown
  lastName: unknown
  password: unknown
  role: unknown
}): ValidationErrors | null {
  const errors: ValidationErrors = {
    username: userRules.username(data.username),
    firstName: userRules.firstName(data.firstName),
    lastName: userRules.lastName(data.lastName),
    password: userRules.passwordOptional(data.password),
    role: userRules.role(data.role),
  }
  const hasErrors = Object.values(errors).some(Boolean)
  return hasErrors ? errors : null
}

export function validatePlatform(data: {
  name: unknown
  icon: unknown
}): PlatformValidationErrors | null {
  const errors: PlatformValidationErrors = {
    name: platformRules.name(data.name),
    icon: platformRules.icon(data.icon),
  }
  const hasErrors = Object.values(errors).some(Boolean)
  return hasErrors ? errors : null
}