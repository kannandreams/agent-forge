// Reads what bin/ctx-filter printed and measures it, for the savings pane.
// Kept free of the mods API so it can be tested with plain Node:
// node dev/measure.test.mjs

// Rough token estimate: about four characters per token for English text and
// code. Shown in the pane as "~", never as an exact count.
export const tokens = (chars) => Math.round(chars / 4)

// Lines in a text, counting a last line with no newline.
export function countLines(text) {
  if (!text) return 0
  let n = 0
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) n++
  return text.endsWith('\n') ? n : n + 1
}

// Removes terminal colour codes, so previews and counts match what is read.
export const plain = (text) => text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '')

// Reads the header bin/ctx-filter prints. Returns:
//   mode: 'pass' | 'fail' | 'repeat' | 'full'
//   exit: the exit code when the header states one, else null
//   logPath: the full log's path when the header names one, else null
// 'full' means the output was small (or CTX_FILTER_OFF=1) and Claude read
// all of it, so nothing was kept out.
export function parseSummary(text) {
  const head = (text ?? '').split('\n', 4).join('\n')
  const log = head.match(/full log: (\S+\.log)/i)
  const logPath = log ? log[1] : null

  if (/^ctx-filter: command passed/m.test(head)) {
    return { mode: 'pass', exit: 0, logPath }
  }
  const failed = head.match(/^ctx-filter: exit (\d+)\./m)
  if (failed) {
    const mode = /looks the same as the previous run/.test(head) ? 'repeat' : 'fail'
    return { mode, exit: Number(failed[1]), logPath }
  }
  return { mode: 'full', exit: null, logPath: null }
}
