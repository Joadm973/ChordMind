import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 1100, height: 640 }, hasTouch: true })

test('La leçon suivante remonte au titre et ouvre un quiz sans ancien score', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0 })
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await button('Apprendre').click()
  await page.getByRole('button', { name: /^Les notes/ }).click()
  const secondLesson = page.getByRole('button', { name: /^Les touches noires/ })
  await expect(secondLesson).toBeDisabled()
  await page.getByRole('button', { name: /^Les 7 notes/ }).click()

  const choices = page.getByRole('group', { name: 'Réponses' }).getByRole('button')
  await expect(choices).toHaveText(['B', 'C', 'F', 'A'])
  await button('A').click()
  await expect(page.getByText('✓ Correct !')).toBeVisible()
  await expect(choices).toHaveText(['B', 'C', 'F', 'A'])
  await button('Suivant').click()
  await button('C').click()
  await button('Résultat').click()
  await expect(page.getByText('Score : 2 / 2')).toBeVisible()

  const next = button('Leçon suivante →')
  await next.scrollIntoViewIfNeeded()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await next.click()
  const title = page.getByRole('heading', { name: 'Les touches noires (dièses et bémols)' })
  await expect(title).toBeInViewport()
  await expect(title).toBeFocused()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page.getByText('Score : 2 / 2')).toHaveCount(0)
  await expect(page.getByText('✓ Leçon validée')).toHaveCount(0)
  await expect(page.getByText("Entre quelles notes n'y a-t-il jamais de touche noire ?")).toBeVisible()

  await button('C et D').click()
  await expect(page.getByText('✗ La réponse était : E et F')).toBeVisible()
  await button('Suivant').click()
  await button('Db').click()
  await button('Résultat').click()
  await expect(page.getByText('Score : 1 / 2')).toBeVisible()
  await expect(page.getByText('✓ Leçon validée')).toHaveCount(0)
  await page.evaluate(() => { Math.random = () => 0.99999 })
  await button('Recommencer').click()
  await expect(choices.first()).toHaveText('E et F')
  await button('E et F').click()
  await button('Suivant').click()
  await button('Db').click()
  await button('Résultat').click()
  await expect(page.getByText('✓ Leçon validée')).toBeVisible()

  await button('Retour').click()
  await expect(secondLesson).toBeEnabled()
  await secondLesson.click()
  await expect(page.getByText('✓ Leçon validée')).toBeVisible()
  await expect(page.getByText('Score : 2 / 2')).toHaveCount(0)
})

test('Le quiz repart de zéro quand une autre analyse est déjà en cache', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0
    for (const [title, answer] of [['Premier', 'C'], ['Deuxième', 'F']]) {
      localStorage.setItem('chordmind:' + title.toLowerCase(), JSON.stringify({
        title, artist: 'Exemple', key: answer, structure: [],
        quiz: [{ question: 'Tonalité de ' + title + ' ?', answer, choices: [answer, 'G', 'Am'] }]
      }))
    }
  })
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await button('Analyser').click()
  const search = page.getByRole('textbox', { name: 'Titre du morceau' })
  for (const [title, answer] of [['Premier', 'C'], ['Deuxième', 'F']]) {
    await search.fill(title)
    await page.getByRole('main').getByRole('button', { name: 'Analyser', exact: true }).click()
    await expect(page.getByText('Tonalité de ' + title + ' ?')).toBeVisible()
    await expect(page.getByRole('group', { name: 'Réponses' }).getByRole('button')).toHaveText(['G', 'Am', answer])
    await button(answer).click()
    await button('Résultat').click()
    await expect(page.getByText('Score : 1 / 1')).toBeVisible()
  }
})

test('La leçon sur la tierce explique le passage majeur-mineur avant le quiz', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    localStorage.setItem('chordmind:progress', JSON.stringify({
      completedLessons: ['note-names', 'accidentals', 'interval-concept']
    }))
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Apprendre', exact: true }).click()
  await page.getByRole('button', { name: /^Les intervalles/ }).click()
  await page.getByRole('button', { name: /^La tierce/ }).click()
  const usage = page.getByRole('region', { name: 'À quoi ça sert ?' })
  await expect(usage).toContainText('passer du majeur au mineur')
  await expect(usage).toContainText('Joue C–E–G ensemble, puis C–E♭–G.')
  await expect(usage.getByRole('heading', { name: 'À essayer au piano' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await expect(page.getByRole('heading', { name: 'Quiz' })).toBeVisible()
})
