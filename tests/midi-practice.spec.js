import { expect, test } from '@playwright/test'
import { midiFixture } from './fixtures/midi-song.js'

test('Analyser: local MIDI import, slow loop, note preview and title search remain available', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    window.pianoSources = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.pianoSources.push({ length: this.buffer?.length, rate: this.playbackRate.value })
      return start.apply(this, args)
    }
  })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Analyser' }).click()
  await expect(page.getByRole('textbox', { name: 'Titre du morceau' })).toBeVisible()
  await page.getByRole('button', { name: 'Fichier MIDI' }).click()
  const file = page.getByLabel('Choisir un fichier MIDI')
  await file.setInputFiles({ name: 'brisé.mid', mimeType: 'audio/midi', buffer: Buffer.from([1,2,3]) })
  await expect(page.getByRole('alert')).toContainText('incomplet')
  let posted = false
  page.on('request', request => { if (request.method() === 'POST') posted = true })
  await file.setInputFiles({ name: 'Étude.mid', mimeType: 'audio/midi', buffer: Buffer.from(midiFixture()) })
  await expect(page.getByRole('heading', { name: 'Étude.mid' })).toBeVisible()
  await expect(page.getByText('C4 · E4', { exact: true })).toBeVisible()
  await page.getByLabel('Début (s)').fill('0.5')
  await page.getByLabel('Fin (s)').fill('0.75')
  await page.getByLabel('Vitesse').selectOption('0.5')
  await expect(page.getByText('G4', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Écouter le passage' }).click()
  const stop = page.getByRole('button', { name: 'Arrêter', exact: true })
  await expect(stop).toBeVisible()
  // Passage is 0.25 s at half speed; it must still be playing after a repeat.
  await expect.poll(() => page.evaluate(() => window.pianoSources.length)).toBeGreaterThanOrEqual(2)
  await expect(stop).toBeVisible()
  const sources = await page.evaluate(() => window.pianoSources)
  expect(sources.every(source => source.length > 0 && Math.abs(source.rate - 2 ** (1 / 12)) < 0.0001)).toBe(true)
  await page.getByLabel('En boucle').uncheck()
  await expect(page.getByRole('button', { name: 'Écouter le passage' })).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(posted).toBe(false)
  expect(errors).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByRole('button', { name: 'Par titre' }).click()
  await expect(page.getByRole('textbox', { name: 'Titre du morceau' })).toBeVisible()
})
