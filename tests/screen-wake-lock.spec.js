import { expect, test } from '@playwright/test'

async function mockWakeLock(page, mode = 'ready') {
  await page.addInitScript(mode => {
    let visibility = 'visible'
    const state = window.wakeTest = { requests: [], releases: 0 }
    state.show = value => {
      visibility = value
      document.dispatchEvent(new Event('visibilitychange'))
    }
    Object.defineProperty(document, 'visibilityState', { get: () => visibility })
    Object.defineProperty(navigator, 'wakeLock', {
      value: mode === 'unsupported' ? undefined : {
        async request(type) {
          state.requests.push(type)
          if (mode === 'denied') throw new DOMException('Denied', 'NotAllowedError')
          const lock = {
            released: false,
            async release() {
              if (this.released) return
              this.released = true
              state.releases++
            }
          }
          if (mode === 'pending') {
            return new Promise(resolve => { state.fulfill = () => resolve(lock) })
          }
          return lock
        }
      }
    })
  }, mode)
}

test('screen stays awake only on the visible app and reacquires on return', async ({ page }) => {
  await mockWakeLock(page)
  await page.goto('/')
  const read = () => page.evaluate(() => [window.wakeTest.requests, window.wakeTest.releases])
  await expect.poll(read).toEqual([['screen'], 0])
  await page.getByRole('button', { name: 'Apprendre', exact: true }).click()
  expect(await read()).toEqual([['screen'], 0])

  await page.evaluate(() => window.wakeTest.show('hidden'))
  await expect.poll(read).toEqual([['screen'], 1])
  await page.evaluate(() => window.wakeTest.show('visible'))
  await expect.poll(read).toEqual([['screen', 'screen'], 1])

  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await expect.poll(read).toEqual([['screen', 'screen'], 2])
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await expect.poll(read).toEqual([['screen', 'screen', 'screen'], 2])
})

test('a late wake lock cannot keep the screen awake in the background', async ({ page }) => {
  await mockWakeLock(page, 'pending')
  await page.goto('/')
  await page.waitForFunction(() => !!window.wakeTest.fulfill)
  await page.evaluate(() => {
    window.wakeTest.show('hidden')
    window.wakeTest.fulfill()
  })
  await expect.poll(() => page.evaluate(() => window.wakeTest.releases)).toBe(1)
})

for (const mode of ['unsupported', 'denied']) {
  test('Piano Libre stays usable when wake lock is ' + mode, async ({ page }) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await mockWakeLock(page, mode)
    await page.goto('/')
    await page.getByRole('button', { name: 'Notes', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Démarrer les 20 notes' })).toBeVisible()
    expect(errors).toEqual([])
  })
}
