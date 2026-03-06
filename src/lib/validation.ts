import validator from 'validator'

export interface ValidationErrors {
  username?: string
  firstName?: string
  lastName?: string
  password?: string
  role?: string
}

const rules = {
  username: (value: unknown): string | undefined => {
    if (typeof value !== 'string' || validator.isEmpty(value))
      return 'Username is required'
    if (!validator.isLength(value, { min: 3, max: 32 }))
      return 'Username must be between 3 and 32 characters'
    if (!validator.isAlphanumeric(value.replace(/_/g, 'a')))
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
    if (!validator.isIn(value, ['admin', 'user']))
      return 'Role must be either admin or user'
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
    username: rules.username(data.username),
    firstName: rules.firstName(data.firstName),
    lastName: rules.lastName(data.lastName),
    password: rules.password(data.password),
    role: rules.role(data.role),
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
    username: rules.username(data.username),
    firstName: rules.firstName(data.firstName),
    lastName: rules.lastName(data.lastName),
    password: rules.passwordOptional(data.password),
    role: rules.role(data.role),
  }

  const hasErrors = Object.values(errors).some(Boolean)
  return hasErrors ? errors : null
}