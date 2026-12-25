import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const archivedWork =
  /(?:^|\/)\.?(?:(?:exec[-_])?plans?|planning|archives?|archived|計[劃畫]|封存)\//i

it.each([
  'plans/a.md',
  'docs/.Plans/a',
  'archive/b.png',
  'x/ARCHIVES/b',
  'docs/exec-plans/a',
])('rejects %s', (path) => expect(archivedWork.test(path)).toBe(true))

it.skipIf(!process.env.CI && !existsSync('.git'))(
  'keeps plans and archives out of the Git index',
  () => {
    const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split(
      '\0',
    )
    expect(files.filter((path) => archivedWork.test(path))).toEqual([])
  },
)

it('keeps the agent router within 256 bytes and its local links valid', () => {
  const router = readFileSync('AGENTS.md', 'utf8')
  expect(Buffer.byteLength(router)).toBeLessThanOrEqual(256)
  const links = Array.from(router.matchAll(/\]\(([^)]+)\)/g), (match) => match[1]!)
  expect(links.length).toBeGreaterThan(0)
  expect(links.filter((path) => !existsSync(path))).toEqual([])
})

it('ships attribution for every bundled SVG', () => {
  const credits = readFileSync('public/third-party-licenses/README.md', 'utf8')
  for (const file of readdirSync('app/assets/icons').filter((name) =>
    name.endsWith('.svg'),
  )) {
    expect(credits).toContain(`\`${file}\``)
  }
})
