import { expect, it } from 'vitest'
import { openScoreboard } from './scoreboard'

it.each([
  { name: 'spirit', root: '.spirit', trigger: '.icon-ghost' },
  { name: 'field', root: '.field', trigger: ':scope > div' },
])(
  'keeps the $name options shaking until they retract after two seconds',
  async ({ root, trigger }) => {
    const page = await openScoreboard()
    const menu = page.locator(root).last()
    const firstOption = menu.locator('.element-menu-option').first()
    const lastOption = menu.locator('.element-menu-option').last()

    await menu.locator(trigger).first().click()
    await firstOption.waitFor()
    const openedAt = performance.now()
    await expect
      .poll(() =>
        firstOption
          .locator('.icon')
          .evaluate((icon) =>
            icon
              .getAnimations()
              .some(
                (animation) =>
                  animation instanceof CSSAnimation &&
                  animation.animationName === 'element-menu-shake' &&
                  animation.effect?.getTiming().iterations === Infinity,
              ),
          ),
      )
      .toBe(true)
    await lastOption.waitFor({ state: 'hidden', timeout: 3500 })
    expect(performance.now() - openedAt).toBeGreaterThanOrEqual(1900)
  },
)
