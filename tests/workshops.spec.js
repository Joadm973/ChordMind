import { test, expect } from '@playwright/test'

test('three mini-lessons work on mobile, independent of the theory unlocks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 })
  await page.addInitScript(() => {
    window.sampleStarts = 0
    const original = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.sampleStarts++
      return original.apply(this, args)
    }
  })
  const button = name => page.getByRole('button', { name, exact: true })
  const open = name => page.getByRole('button', { name: new RegExp(name) }).click()
  const sampled = () => page.evaluate(() => window.sampleStarts)
  const key = name => button(name).locator('rect')
  await page.goto('/')
  await button('Apprendre').click()
  await expect(page.getByRole('button', { name: /^Les accords/ })).toBeDisabled()
  await open('Jouer à deux mains')
  await expect(page.getByText('Temps 1 · Main gauche')).toBeVisible()
  await expect(page.getByText('Temps 3 · Main droite')).toBeVisible()
  await button('Écouter l’exemple').click()
  await expect.poll(sampled).toBeGreaterThan(0)
  await button('Arrêter le son').click()
  await button('2. Les deux ensemble').click()
  await expect(page.getByText('Temps 1 · Deux mains')).toBeVisible()
  await expect(page.getByText('C3 à gauche · C4 + E4 + G4 à droite')).toBeVisible()
  await button('Essayer au clavier').click()
  await expect(key('C3')).toHaveAttribute('fill', '#ff927d')
  await button('Mesure 2 : G').click()
  await expect(key('G3')).toHaveAttribute('fill', '#ff927d')
  const before = await sampled()
  await button('G3').press('Enter')
  await expect.poll(sampled).toBeGreaterThan(before)
  await button('Retour').click()

  await open('Enchaîner des accords')
  await button('Essayer au clavier').click()
  await button('Mesure 2 : G').click()
  await expect(key('G4')).toHaveAttribute('fill', '#ff927d')
  await expect(key('B3')).toHaveAttribute('fill', '#ff927d')
  await button('Retour').click()

  await open('Improviser avec trois notes')
  await button('Essayer au clavier').click()
  await expect(page.getByRole('region', { name: 'Clavier de la mini-leçon' })).toBeVisible()
  const beforeLoop = await sampled()
  await button('Lancer la boucle').click()
  await expect.poll(sampled).toBe(beforeLoop + 3)
  await expect(button('Mesure 2 : Am')).toHaveAttribute('aria-pressed', 'true', { timeout: 5000 })
  const duringLoop = await sampled()
  await button('C4').press('Enter')
  await expect.poll(sampled).toBeGreaterThan(duringLoop)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await button('Retour').click()
  await expect(page.getByRole('heading', { name: 'Mini-leçons à jouer' })).toBeVisible()
  await expect(button('Arrêter le son')).toHaveCount(0)
})
