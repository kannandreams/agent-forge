export type RunMode = 'pass' | 'fail' | 'repeat' | 'full'

// One filtered command: the full output against what Claude read.
export type Run = {
  id: string
  command: string
  mode: RunMode
  exit: number | null
  at: number
  rawLines: number
  rawChars: number
  shownLines: number
  shownChars: number
}

// The latest run's text, for the before and after view.
export type Preview = {
  id: string
  rawHead: string[]
  shown: string[]
}

declare module 'claude-code' {
  interface PluginState {
    'ctx-filter': {
      runs: Shaped<Run[]>
      preview: Shaped<Preview[]>
    }
  }
}
