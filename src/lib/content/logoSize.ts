export const LOGO_SIZES = ['regular', 'large', 'largest'] as const

export type LogoSize = (typeof LOGO_SIZES)[number]

export const DEFAULT_LOGO_SIZE: LogoSize = 'regular'
