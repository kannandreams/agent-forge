export type SummaryMode = 'pass' | 'fail' | 'repeat' | 'full'

export function tokens(chars: number): number
export function countLines(text: string): number
export function plain(text: string): string
export function parseSummary(text: string): {
  mode: SummaryMode
  exit: number | null
  logPath: string | null
}
