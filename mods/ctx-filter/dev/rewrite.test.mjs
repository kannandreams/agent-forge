// Unit tests for the command rules. Run: node dev/rewrite.test.mjs
import assert from 'node:assert/strict'
import { rewrite, unwrap } from '../hooks/rewrite.js'

const wrapped = (c, o) => rewrite(c, { bin: '/p/ctx-filter', ...o }) !== null
let n = 0
const yes = (c, o) => { assert.ok(wrapped(c, o), 'expected wrap: ' + c); n++ }
const no = (c, o) => { assert.ok(!wrapped(c, o), 'expected no wrap: ' + c); n++ }

// Test runners are wrapped
yes('pytest')
yes('pytest -x tests/test_orders.py')
yes('uv run pytest -q')
yes('cd api && pytest')
yes('npm test')
yes('pnpm run test -- --coverage')
yes('npx vitest run')
yes('cargo test --workspace')
yes('go test ./...')
yes('./gradlew :core:test')
yes('mvn -q verify')
yes('make test')
yes('pytest 2>&1')
yes('cd mods/ctx-filter/dev/demo && make test') // a path naming the mod is not a wrapper

// Already wrapped
no(rewrite('pytest', { bin: '/p/ctx-filter' }))

// unwrap recovers the original command, multi-line ones included
assert.equal(unwrap(rewrite('cd api && pytest -x', { bin: '/p/ctx-filter' })), 'cd api && pytest -x'); n++
assert.equal(unwrap(rewrite('pytest \\\n  -x', { bin: '/p/ctx-filter' })), 'pytest \\\n  -x'); n++
assert.equal(unwrap('pytest'), null); n++

// Not on the list
no('ls -la')
no('git status')
no('cat pytest.ini')
no('npm run build')          // builds are off until you uncomment them
no('make version')
yes('echo run pytest later')  // false match, harmless: small output is shown in full

// Escape hatches and unsafe shapes
no('CTX_RAW=1 pytest')
no('pytest | tail -20')
no('pytest > out.txt')
no('jest --watch')
no('npm run dev')
no('pytest', { background: true })

// Rewritten command shape
const r = rewrite("pytest -k 'it''s'", { bin: '/p/ctx-filter' })
assert.match(r, /^if __ctx_log="\$\(bash '\/p\/ctx-filter' --new-log\)"; then\n\{ pytest -k 'it''s'\n\} >"\$__ctx_log" 2>&1; bash '\/p\/ctx-filter' --summarize "\$__ctx_log" \$\? /)
assert.match(r, /\nelse\npytest -k 'it''s'\nfi$/)
n++

console.log(`rewrite: ${n} checks passed`)

// Command followed by ; or && or )
assert.ok(rewrite('pytest; echo done', { bin: 'x' }) !== null)
assert.ok(rewrite('(cd api && go test ./...)', { bin: 'x' }) !== null)
console.log('rewrite: separator checks passed')
