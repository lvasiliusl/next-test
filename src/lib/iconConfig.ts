export const ALLOWED_MIME_TYPES: string[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]

export const ICON_MAX_SIZE = parseInt(process.env.ICON_MAX_SIZE ?? '524288') // 512KB default
