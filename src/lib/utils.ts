import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]+$/

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function looksLikeSolanaAddress(x?: string | null): x is string {
  if (!x) return false
  const len = x.length
  return len >= 32 && len <= 44 && BASE58.test(x)
}
