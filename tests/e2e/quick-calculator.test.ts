import type { Page } from 'playwright'
import { expect, it } from 'vitest'
import { openScoreboard } from './scoreboard'

async function selectMode(page: Page, mode: '一般計算機' | '快捷模式') {
  await page.getByRole('button', { name: '對戰設定' }).click()
  const settings = page.getByRole('dialog', { name: '對戰設定' })
  await settings.getByText(mode, { exact: true }).click()
  expect(await settings.getByRole('radio', { name: mode }).isChecked()).toBe(true)
  await settings.getByRole('button', { name: '關閉' }).click()
}

it('remembers the mode and applies card points on a small screen', async () => {
  const page = await openScoreboard()
  const viewport = { width: 320, height: 568 }
  await page.setViewportSize(viewport)
  await selectMode(page, '快捷模式')
  await page.reload()

  const hp = page.locator('.hp').first()
  const dialog = page.getByRole('dialog', { name: '快捷模式' })
  await hp.click()
  await dialog.waitFor()
  const box = (await dialog.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
  expect(await dialog.evaluate((element) => element.scrollHeight)).toBeLessThanOrEqual(
    box.height,
  )

  const preview = dialog.getByRole('status', { name: '變動預覽' })
  const apply = dialog.getByRole('button', { name: '套用' })
  expect(await apply.isDisabled()).toBe(true)
  await dialog.getByRole('button', { name: '4', exact: true }).click()
  await dialog.getByRole('button', { name: '4', exact: true }).click()
  await dialog.getByRole('button', { name: '3', exact: true }).click()
  expect(await preview.innerText()).toBe('扣除 33 點')

  await dialog.getByRole('button', { name: '×8', exact: true }).click()
  expect(await preview.innerText()).toBe('扣除 88 點')
  await dialog.getByRole('button', { name: '自動 ×3' }).click()
  await dialog.getByRole('button', { name: '相抵' }).click()
  expect(await preview.innerText()).toBe('扣除 17 點')

  await dialog
    .getByRole('button', { name: '自訂點數' })
    .getByText('扣除 17 點', { exact: true })
    .click()
  const keypad = page.getByRole('dialog', { name: '自訂點數' })
  expect(await keypad.getByRole('status', { name: '輸入的點數' }).innerText()).toBe('17')
  const keypadBox = (await keypad.boundingBox())!
  expect(keypadBox.x).toBeGreaterThanOrEqual(0)
  expect(keypadBox.y).toBeGreaterThanOrEqual(0)
  expect(keypadBox.x + keypadBox.width).toBeLessThanOrEqual(viewport.width)
  expect(keypadBox.y + keypadBox.height).toBeLessThanOrEqual(viewport.height)
  expect(await keypad.getByRole('button', { name: /^[0-9]$/ }).count()).toBe(10)
  await keypad.getByRole('button', { name: '9', exact: true }).click()
  await page.keyboard.press('Escape')
  await keypad.waitFor({ state: 'hidden' })
  expect(await preview.innerText()).toBe('扣除 17 點')

  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  expect(await hp.innerText()).toBe('250')

  await hp.click()
  expect(await apply.isDisabled()).toBe(true)
  await dialog.getByRole('button', { name: '3', exact: true }).click()
  expect(await preview.innerText()).toBe('扣除 7 點')
  await dialog.getByRole('button', { name: '×2', exact: true }).click()
  expect(await preview.innerText()).toBe('扣除 14 點')
  await apply.click()
  await expect.poll(() => hp.innerText(), { timeout: 3000 }).toBe('236')

  await selectMode(page, '一般計算機')
  await hp.click()
  await page.locator('dialog[open]').getByLabel('等於').waitFor()
})

it('shows ordinary damage at ×5, a critical hit at ×6, and the capped increase', async () => {
  const page = await openScoreboard()
  await selectMode(page, '快捷模式')
  const hp = page.locator('.hp').first()
  const dialog = page.getByRole('dialog', { name: '快捷模式' })
  const damage = page.locator('.score-change-number')

  async function applyCardPoints(multiplier: string, add = false) {
    await hp.click()
    await dialog.getByRole('button', { name: '3', exact: true }).click()
    await dialog.getByRole('button', { name: multiplier, exact: true }).click()
    if (add) await dialog.getByRole('switch', { name: '加上點數' }).click()
    await dialog.getByRole('button', { name: '套用' }).click()
  }

  await applyCardPoints('×5')
  const ordinary = damage.getByText('−35', { exact: true })
  await ordinary.waitFor()
  expect(await damage.getByText('爆擊', { exact: true }).count()).toBe(0)
  await ordinary.waitFor({ state: 'detached' })

  await applyCardPoints('×6')
  const critical = page.locator('.score-change-number--critical')
  await critical.getByText('−42', { exact: true }).waitFor()
  expect(await critical.getByText('爆擊', { exact: true }).isVisible()).toBe(true)
  await expect.poll(() => hp.innerText(), { timeout: 3000 }).toBe('173')

  await applyCardPoints('×12', true)
  const gain = page.locator('.score-change-number--gain')
  await gain.getByText('+77', { exact: true }).waitFor()
  expect(await gain.getByText('爆擊', { exact: true }).count()).toBe(0)
  await expect.poll(() => hp.innerText(), { timeout: 3000 }).toBe('250')
})

it('applies custom and fixed points to the selected shield and supports undo', async () => {
  const page = await openScoreboard()
  await page.setViewportSize({ width: 1000, height: 800 })
  await selectMode(page, '快捷模式')
  const shields = page.locator('.shield')
  const shield = shields.nth(1)
  const dialog = page.getByRole('dialog', { name: '快捷模式' })
  const custom = dialog.getByRole('button', { name: '自訂點數' })
  const keypad = page.getByRole('dialog', { name: '自訂點數' })
  const draft = keypad.getByRole('status', { name: '輸入的點數' })
  const confirm = keypad.getByRole('button', { name: '確認' })
  const preview = dialog.getByRole('status', { name: '變動預覽' })
  const apply = dialog.getByRole('button', { name: '套用' })
  const add = dialog.getByRole('switch', { name: '加上點數' })
  const expectShieldPoints = (points: string) =>
    expect
      .poll(() => shields.allInnerTexts(), { timeout: 3000 })
      .toEqual(['', points, '', ''])

  await shield.click()
  expect(await add.getAttribute('aria-checked')).toBe('true')
  await custom.click()
  for (const digit of ['4', '5', '0']) {
    await keypad.getByRole('button', { name: digit, exact: true }).click()
  }
  expect(await draft.innerText()).toBe('450')
  await keypad.getByRole('button', { name: '退格' }).click()
  expect(await draft.innerText()).toBe('45')
  await confirm.click()
  expect(await preview.innerText()).toBe('加上 45 點')

  await custom.click()
  expect(await draft.innerText()).toBe('45')
  await keypad.getByRole('button', { name: '清除' }).click()
  expect(await draft.innerText()).toBe('—')
  await keypad.getByRole('button', { name: '取消' }).click()
  expect(await preview.innerText()).toBe('加上 45 點')
  expect(await shield.innerText()).toBe('')
  await apply.click()
  await page
    .locator('.score-change-number--gain')
    .getByText('+45', { exact: true })
    .waitFor()
  await expectShieldPoints('45')

  await shield.click()
  expect(await add.getAttribute('aria-checked')).toBe('false')
  await custom.click()
  expect(await draft.innerText()).toBe('—')
  await keypad.getByRole('button', { name: '5', exact: true }).click()
  await confirm.click()
  await dialog.getByRole('button', { name: '扣除 20 點' }).click()
  await dialog.waitFor({ state: 'hidden' })
  await page.locator('.score-change-number').getByText('−20', { exact: true }).waitFor()
  await expectShieldPoints('25')

  await shield.click()
  await add.click()
  await dialog.getByRole('button', { name: '加上 10 點' }).click()
  await expectShieldPoints('35')

  const box = (await shield.boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + box.width / 2, y)
  await page.mouse.down()
  await page.mouse.move(5, y, { steps: 20 })
  await page.mouse.move(-20, y)
  await page.mouse.up()
  await expectShieldPoints('25')
})
