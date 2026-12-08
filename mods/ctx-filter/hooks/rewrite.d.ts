export const NOISY: RegExp[]
export const NEVER: RegExp[]
export function quote(s: string): string
export function unwrap(command: unknown): string | null
export function rewrite(
  command: unknown,
  opts?: { background?: boolean; bin?: string },
): string | null
