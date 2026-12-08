import { test, expect } from '@playwright/test'
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
test('Séance tactile, piano physique et composition', async ({ page }) => {
  const failures = []
  page.on('pageerror', (e) => failures.push(e.message))
  const btn = (name) => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await btn('S’entraîner').click()
  await btn('Commencer ma séance').click()
  await btn('Démarrer les 20 notes').click()
  await page.locator('[data-key=A4]').tap()
  await expect(page.getByRole('status')).toContainText('Fluide')
  await btn('Bloc suivant').click()
  await expect(
    page.getByRole('heading', { name: 'Construis Am' })
  ).toBeVisible()
  for (const n of ['A3', 'C4', 'E4'])
    await page.locator('[data-key="' + n + '"]').tap()
  await btn('Valider les notes').click()
  await expect(page.getByRole('status')).toContainText('Fluide')
  await btn('Bloc suivant').click()
  for (const n of ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'])
    await page.locator('[data-key="' + n + '"]').tap()
  await expect(page.getByRole('status')).toContainText('Fluide')
  await btn('Bloc suivant').click()
  await btn('Lancer la boucle').click()
  await expect(page.getByText('Départ dans 4')).toBeVisible()
  await btn('Terminer le passage').click()
  await btn('Avec hésitation').click()
  await btn('Bloc suivant').click()
  await btn('Terminer la séance').click()
  await page.getByLabel('Instrument').selectOption('physical')
  await btn('Notes').click()
  await btn('Défilement chronométré').click()
  await btn('Démarrer le défilement').click()
  await expect(page.getByText('1 / 20', { exact: true })).toBeVisible()
  await btn('Revenir à l’exercice').click()
  await btn('Avec hésitation').click()
  await btn('Retour').click()
  await btn('Mon parcours · 12 semaines').click()
  await page.getByRole('button', { name: /Semaines 1 à 3/ }).click()
  for (const cb of await page.getByRole('checkbox').all()) await cb.check()
  await btn('Valider mon passage').click()
  await expect(
    page.getByRole('button', { name: /Semaines 1 à 3/ })
  ).toContainText('1/2')
  await btn('Retour').click()
  await page.getByLabel('Instrument').selectOption('screen')
  await btn('Carnet de composition').click()
  await btn('Enregistrer un motif').click()
  await page.locator('[data-key=G4]').tap()
  await btn('Arrêter').click()
  await btn('Créer une variation B').click()
  await btn('Enregistrer l’idée').click()
  const download = page.waitForEvent('download')
  await btn('Exporter en MIDI').click()
  expect((await download).suggestedFilename()).toMatch(/\.mid$/)
  await page.reload()
  await btn('S’entraîner').click()
  await btn('Carnet de composition').click()
  const picker = page.getByLabel('Idée enregistrée')
  await picker.selectOption({ label: 'Ma première idée' })
  await expect(btn('Section B')).toBeVisible()
  if (
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  )
    throw Error('Horizontal overflow')
  if (failures.length) throw Error(failures.join(','))
})

test('Connexion et déconnexion MIDI', async ({ page }) => {
  const errs = []
  page.on('pageerror', (e) => errs.push(e.message))
  await page.addInitScript(() => {
    const device = new EventTarget(),
      port = Object.assign(new EventTarget(), {
        id: 'piano',
        state: 'connected',
        name: 'Piano test'
      })
    device.inputs = new Map([['piano', port]])
    navigator.requestMIDIAccess = async () => device
    window.sendNotes = (ns) =>
      ns.forEach((n) => {
        port.dispatchEvent(
          Object.assign(new Event('midimessage'), { data: [144, n, 96] })
        )
        port.dispatchEvent(
          Object.assign(new Event('midimessage'), { data: [128, n, 0] })
        )
      })
    window.disconnect = () => {
      port.state = 'disconnected'
      device.dispatchEvent(new Event('statechange'))
    }
  })
  const btn = (name) => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await btn('S’entraîner').click()
  await page.getByLabel('Instrument').selectOption('midi')
  await expect(page.getByRole('combobox', { name: /Entrée/ })).toBeVisible()
  await btn('Accords').click()
  await expect(page.getByRole('heading', { name: 'Construis C' })).toBeVisible()
  await page.getByRole('combobox', { name: 'Clavier', exact: true }).selectOption('full')
  await page.evaluate(() => window.sendNotes([72, 76, 79]))
  await expect(page.locator('[data-key="C5"] rect')).toHaveAttribute('fill', '#ff927d')
  await btn('Valider les notes').click()
  await expect(page.getByRole('status')).toContainText('Fluide')
  await page.evaluate(() => window.disconnect())
  await expect(page.getByLabel('Instrument')).toHaveValue('physical')
  await expect(btn('Continuer')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Construis Am' })).toBeVisible()
  await btn('Avec hésitation').click()
  const history = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('chordmind.practice.v1'))
  )
  if (
    history[0].mode !== 'midi' ||
    history[1].mode !== 'physical' ||
    history[1].ms != null
  )
    throw Error('Incorrect measurement')
  await btn('Retour').click()
  await page.getByLabel('Instrument').selectOption('midi')
  await expect(
    page.getByText('Entrée MIDI indisponible.', { exact: false })
  ).toBeVisible()
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'requestMIDIAccess', { value: undefined })
  )
  await btn('Notes').click()
  await page.getByText('Réglages · Piano physique', {exact:true}).click()
  await expect(
    page.getByRole('option', { name: /MIDI · indisponible/ })
  ).toHaveAttribute('disabled', '')
  if (errs.length) throw Error(errs.join(','))
})

test('Retour dans l’en-tête et notes enchaînées sans clic', async ({ page }) => {
  const failures = []
  page.on('pageerror', (e) => failures.push(e.message))
  const btn = (name) => page.getByRole('button', { name, exact: true })
  const back = btn('Retour')
  await page.goto('/')
  await expect(back).toHaveCount(0)

  // Apprendre : accueil → niveau → retour à l'accueil
  await btn('Apprendre').click()
  await expect(back).toHaveCount(0)
  await page.getByRole('button', { name: /^Les notes/ }).click()
  await expect(page.getByRole('heading', { name: 'Les notes' })).toBeVisible()
  await back.click()
  await expect(page.getByRole('heading', { name: 'Les bases' })).toBeVisible()
  await expect(back).toHaveCount(0)

  // S'entraîner : un exercice ouvert depuis Mon parcours ramène à Mon parcours
  await btn('S’entraîner').click()
  await expect(back).toHaveCount(0)
  await btn('Mon parcours · 12 semaines').click()
  await expect(back).toBeVisible()
  await page.getByRole('button', { name: /Semaines 1 à 3/ }).click()
  await btn('Notes').click()
  await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toHaveCount(0)
  await back.click()
  await expect(page.getByRole('heading', { name: 'Mon parcours', level: 2 })).toBeVisible()
  await back.click()
  await expect(
    page.getByRole('heading', { name: 'Ma séance du jour' })
  ).toBeVisible()
  await expect(back).toHaveCount(0)

  // Notes : la note suivante arrive sans cliquer sur « Continuer »
  // Écran assez court pour que la page déborde, comme sur iPhone dans Safari
  await page.setViewportSize({ width: 390, height: 560 })
  await btn('Notes').click()
  await btn('Démarrer les 20 notes').click()
  await expect(page.getByText('Note 1 / 20')).toBeVisible()
  const pageHeight = () =>
    page.evaluate(() => document.documentElement.scrollHeight)
  const prompt = await page.getByRole('heading', { name: /^Retrouve / }).textContent()
  const key = page.locator('[data-key="' + prompt.replace('Retrouve ', '') + '4"]')
  // Une seule octave, donc de grosses touches : plus de 40 px de large sur iPhone
  await expect(page.locator('[data-key$="3"]')).toHaveCount(0)
  // Page en bas : Playwright ne la fait pas défiler pour atteindre la touche
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  const before = await page.locator('[data-key="C4"]').boundingBox()
  const heightBefore = await pageHeight()
  expect(before.width).toBeGreaterThan(40)
  await key.tap()
  await expect(
    page.getByRole('status').filter({ hasText: /Fluide|hésitation|À revoir/ })
  ).toBeVisible()
  // Le clavier ne bouge ni pendant le résultat, ni à la note suivante
  const during = await page.locator('[data-key="C4"]').boundingBox()
  // La hauteur de la page ne change pas non plus quand le commentaire s'affiche
  expect(await pageHeight()).toBe(heightBefore)
  await expect(page.getByText('Note 2 / 20')).toBeVisible({ timeout: 4000 })
  const after = await page.locator('[data-key="C4"]').boundingBox()
  expect(await pageHeight()).toBe(heightBefore)
  expect(during.y).toBeCloseTo(before.y, 0)
  expect(after.y).toBeCloseTo(before.y, 0)
  await expect(btn('Continuer')).toHaveCount(0)
  if (failures.length) throw Error(failures.join(','))
})

test('Studio sombre en PWA, navigation au pouce et texte agrandi', async ({page}) => {
  await page.setViewportSize({width:402,height:874})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/')
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:62,bottom:34}})
  await expect(page).toHaveTitle('Piano Libre')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(16, 17, 18)')
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(246, 238, 227)')
  await expect(page.locator('.practice-hero')).toHaveCSS('background-color', 'rgb(37, 33, 29)')
  await expect(page.getByRole('button', { name: 'Commencer ma séance' }))
    .toHaveCSS('background-color', 'rgb(240, 163, 139)')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#101112')
  const header = page.getByRole('banner')
  const logo = await header.locator('img').boundingBox()
  expect(logo.y).toBeGreaterThanOrEqual(62)
  expect(logo.x + logo.width / 2).toBeCloseTo(402 / 2, 0)
  await expect(header.getByRole('heading', { name: 'Piano Libre' })).toHaveClass('sr-only')
  const nav=page.getByRole('navigation',{name:'Navigation principale'})
  const tabs = nav.getByRole('button')
  await expect(tabs).toHaveCount(3)
  for (const [index, label] of ['Apprendre', 'S’entraîner', 'Analyser'].entries()) {
    await expect(tabs.nth(index)).toHaveAccessibleName(label)
    await expect(tabs.nth(index)).toHaveText('')
  }
  const tab=nav.getByRole('button',{name:'S’entraîner'})
  await expect(tab).toHaveAttribute('aria-current','page')
  const box=await tab.boundingBox()
  expect(box.height).toBeGreaterThanOrEqual(44)
  expect(box.y+box.height).toBeLessThanOrEqual(874-34)
  await expect(page.getByRole('list',{name:'Progression de la séance'}).getByRole('listitem')).toHaveCount(4)
  const learnTab = nav.getByRole('button', { name: 'Apprendre' })
  await learnTab.click()
  await expect(learnTab).toHaveAttribute('aria-current', 'page')
  await tab.click()
  await expect(page.getByRole('button', { name: 'Commencer ma séance' })).toBeVisible()
  for(const size of [{width:402,height:874},{width:874,height:402}]){
    await page.setViewportSize(size)
    await page.evaluate(()=>document.documentElement.style.fontSize='125%')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
  }
  await nav.getByRole('button',{name:'Analyser'}).click()
  await expect(page.getByRole('textbox',{name:'Titre du morceau'})).toBeVisible()
  const manifest=await (await page.request.get('/manifest.webmanifest')).json()
  expect(manifest.name).toBe('Piano Libre')
  expect(manifest.display).toBe('standalone')
  expect(manifest.theme_color).toBe('#101112')
  expect(manifest.background_color).toBe('#101112')
})

test('Construire F : corriger les touches puis réessayer le même accord', async ({page}) => {
  const button = name => page.getByRole('button', {name, exact:true})
  const key = name => page.locator('[data-key="' + name + '"]')
  await page.goto('/')
  await button('Accords').click()
  const settings = page.locator('.instrument-settings summary')
  await settings.click()
  await page.getByLabel('Tonalité').selectOption('F')
  await settings.click()
  await expect(page.getByRole('heading', {name:'Construis F'})).toBeVisible()
  for (const n of ['F3','G#3','B3']) await key(n).tap()
  await button('Valider les notes').click()
  await expect(page.getByRole('status')).toContainText('F = F · A · C')
  for (const n of ['F3','A3','C4']) await expect(key(n).locator('rect')).toHaveAttribute('fill','#8cd4ae')
  for (const n of ['G#3','B3']) await expect(key(n).locator('rect')).toHaveAttribute('fill','#ffb680')
  await button('Réessayer').click()
  await expect(page.getByRole('heading', {name:'Construis F'})).toBeVisible()
  await expect(button('Valider les notes')).toBeDisabled()
  await expect(key('A3').locator('rect')).toHaveAttribute('fill','#f5f1e9')
  for (const n of ['C3','F3','A3']) await key(n).tap()
  await button('Valider les notes').click()
  await expect(page.getByRole('status')).toContainText('Avec hésitation')
  await expect(button('Continuer')).toHaveCount(0)
  await expect(page.getByRole('heading', {name:'Construis Dm'})).toBeVisible()
})

test('Tablette : la page occupe toute la largeur, le téléphone ne change pas', async ({
  page
}) => {
  const failures = []
  page.on('pageerror', (e) => failures.push(e.message))
  const btn = (name) => page.getByRole('button', { name, exact: true })
  const noOverflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)

  // Tablette en paysage : colonne pleine largeur, séance à gauche et exercices à droite
  await page.setViewportSize({ width: 1340, height: 838 })
  await page.goto('/')
  const main = await page.locator('.studio-main').boundingBox()
  expect(main.width).toBeGreaterThan(1340 - 2 * 60)
  const primary = await page.locator('.practice-primary').boundingBox()
  const secondary = await page.locator('.practice-secondary').boundingBox()
  expect(secondary.x).toBeGreaterThan(primary.x + primary.width)
  expect(secondary.y).toBeCloseTo(primary.y, 0)
  expect(await noOverflow()).toBe(true)

  // Le clavier de notes grandit avec l'écran, sans dépasser la moitié de la hauteur
  await btn('Notes').click()
  await btn('Démarrer les 20 notes').click()
  const keyboard = await page
    .locator('svg')
    .filter({ has: page.locator('[data-key="C4"]') })
    .boundingBox()
  expect((await page.locator('[data-key="C4"]').boundingBox()).width).toBeGreaterThan(100)
  expect(keyboard.height).toBeLessThanOrEqual(838 * 0.52 + 1)
  expect(await noOverflow()).toBe(true)

  // Téléphone : une seule colonne, la séance au-dessus des exercices, sans débordement
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const phonePrimary = await page.locator('.practice-primary').boundingBox()
  const phoneSecondary = await page.locator('.practice-secondary').boundingBox()
  expect(phoneSecondary.y).toBeGreaterThanOrEqual(phonePrimary.y + phonePrimary.height)
  expect(phonePrimary.width).toBeCloseTo(358, 0)
  expect(await noOverflow()).toBe(true)
  await btn('Analyser').click()
  await expect(page.getByRole('heading', { name: 'Analyser un morceau' })).toBeVisible()
  expect(await noOverflow()).toBe(true)
  if (failures.length) throw Error(failures.join(','))
})

test('Séance express tactile : huit notes, un accord et une boucle', async ({ page }) => {
  const btn = (name) => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Séance express · 5 min' })).toBeVisible()
  await expect(btn('Commencer ma séance')).toBeVisible()
  await btn('Démarrer la séance express').click()
  const progress = page.locator('.session-progress')
  await expect(progress).toContainText('Séance express · 1/3 · Notes')
  await expect(progress).toContainText(/(?:1 min 00|0 min 5[0-9]) s/)
  await btn('Démarrer les 8 notes').click()
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByText('Note ' + i + ' / 8')).toBeVisible()
    const heading = page.getByRole('heading', { name: /^Retrouve [A-G]$/ })
    await expect(heading).toBeVisible()
    const note = (await heading.textContent()).at(-1)
    await page.locator('[data-key="' + note + '4"]').tap()
  }
  await expect(page.getByText('8 / 8 notes retrouvées.')).toBeVisible()
  await btn('Bloc suivant').click()
  await expect(progress).toContainText('Séance express · 2/3 · Accords')
  await expect(page.getByRole('heading', { name: 'Construis Am' })).toBeVisible()
  for (const n of ['A3', 'C4', 'E4']) await page.locator('[data-key="' + n + '"]').tap()
  await btn('Valider les notes').click()
  await expect(page.getByRole('status')).toContainText('Fluide')
  await btn('Bloc suivant').click()
  await expect(progress).toContainText(/Séance express · 3\/3/)
  await expect(page.locator('.progression span').first()).toHaveText('Am')
  await btn('Lancer la boucle').click()
  await expect(page.getByText('Départ dans 4')).toBeVisible()
  await btn('Terminer le passage').click()
  await btn('Terminer la séance').click()
  await expect(page.getByRole('status')).toHaveText('Séance terminée. Tes résultats sont enregistrés.')
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem('chordmind.practice.v1')))
  expect(records.map((record) => record.skill)).toEqual([
    ...Array(8).fill('notes'), 'chords', 'improv'
  ])
})

test('Séance express sur piano physique sans clavier ni MIDI', async ({ page }) => {
  const btn = (name) => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await btn('Sur mon piano').click()
  await expect(page.getByText('Réglages · Piano physique')).toBeVisible()
  await expect(page.locator('[data-key]')).toHaveCount(0)
  await btn('Défilement chronométré').click()
  await btn('Démarrer le défilement').click()
  await expect(page.getByText('1 / 8', { exact: true })).toBeVisible()
  await btn('Bloc suivant').click()
  await expect(page.getByRole('heading', { name: 'Construis Am' })).toBeVisible()
  await btn('Fluide').click()
  await btn('Bloc suivant').click()
  await expect(page.getByRole('heading', { name: 'Improviser sur quatre accords' })).toBeVisible()
  await expect(page.locator('[data-key]')).toHaveCount(0)
  await btn('Retour').click()
  await expect(page.getByRole('heading', { name: 'Ma séance du jour' })).toBeVisible()
})

test('Séance du jour sur piano physique : les accords s’enchaînent après chaque évaluation', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await page.getByLabel('Instrument').selectOption('physical')
  await button('Commencer ma séance').click()
  await button('Bloc suivant').click()
  await expect(page.locator('.session-progress')).toContainText('Ma séance · 2/5 · Accords')
  const heading = page.getByRole('heading', { name: /^Construis / })
  await expect(heading).toBeVisible()

  for (const rating of ['Fluide', 'Avec hésitation', 'À revoir']) {
    const prompt = await heading.textContent()
    await button(rating).click()
    await expect(button('Continuer')).toHaveCount(0)
    await expect(heading).not.toHaveText(prompt)
    await expect(button('Fluide')).toBeEnabled()
  }

  const records = await page.evaluate(() => JSON.parse(localStorage.getItem('chordmind.practice.v1')))
  expect(records.map(record => [record.skill, record.mode, record.rating])).toEqual([
    ['chords', 'physical', 'Fluide'],
    ['chords', 'physical', 'Avec hésitation'],
    ['chords', 'physical', 'À revoir'],
  ])
})

test('Reconnaître un accord : Continuer apparaît à droite sans défilement', async ({ page }) => {
  const button = (name) => page.getByRole('button', { name, exact: true })
  await page.setViewportSize({ width: 390, height: 600 })
  await page.goto('/')
  await button('Accords').click()
  await page.getByRole('combobox', { name: /^Exercice/ }).selectOption('Reconnaître')
  await expect(page.getByRole('heading', { name: 'Quel accord vois-tu ?' })).toBeVisible()
  await button('Afficher le repère').click()
  await expect(button('Continuer')).toBeHidden()

  const choice = page.locator('.chord-answer-row .practice-options button').first()
  await choice.scrollIntoViewIfNeeded()
  const keyboard = page.locator('[data-key="C3"]')
  const before = await keyboard.boundingBox()
  const scrollY = await page.evaluate(() => window.scrollY)
  await choice.tap()
  const next = button('Continuer')
  await expect(next).toBeInViewport({ ratio: 1 })
  const nextBox = await next.boundingBox()
  const choiceBox = await choice.boundingBox()
  expect(nextBox.x).toBeGreaterThan(choiceBox.x + choiceBox.width)
  expect(nextBox.y).toBeCloseTo(choiceBox.y, 0)
  expect(await keyboard.boundingBox()).toEqual(before)
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY)

  // A tap at the displayed coordinates works directly, without Playwright scrolling.
  await page.touchscreen.tap(nextBox.x + nextBox.width / 2, nextBox.y + nextBox.height / 2)
  await expect(next).toBeHidden()
  await expect(choice).toBeEnabled()
})

test('Tonalités libres : construire B♭ et jouer F♯ mineur sans changer la séance du jour', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true })
  const settings = page.locator('.instrument-settings summary')
  const tonality = page.getByLabel('Tonalité', { exact: true })
  const tapKeys = async notes => {
    for (const note of notes) await page.locator(`[data-key="${note}"]`).tap()
  }
  await page.goto('/')
  await button('Accords').click()
  await settings.click()
  await expect(tonality.locator('option')).toHaveCount(24)
  await expect(tonality.locator('optgroup').nth(0)).toHaveAttribute('label', 'Pour commencer')
  await expect(tonality.locator('optgroup').nth(1)).toHaveAttribute('label', 'Majeures')
  await expect(tonality.locator('optgroup').nth(2)).toHaveAttribute('label', 'Mineures')
  await tonality.selectOption({ label: 'B♭' })
  await settings.click()
  await expect(page.getByRole('heading', { name: 'Construis B♭' })).toBeVisible()
  await tapKeys(['A#3', 'D4', 'F4'])
  await button('Valider les notes').click()
  await expect(page.getByRole('status')).toContainText('Fluide')

  await button('Retour').click()
  await button('Gammes et tonalités').click()
  await settings.click()
  await tonality.selectOption({ label: 'F♯m' })
  await settings.click()
  await expect(page.getByRole('heading', { name: 'Monte la gamme de F♯m' })).toBeVisible()
  await tapKeys(['F#3', 'G#3', 'A3', 'B3', 'C#4', 'D4', 'E4', 'F#4'])
  await expect(page.getByRole('status')).toContainText('Fluide')

  await button('Retour').click()
  await button('Commencer ma séance').click()
  await button('Bloc suivant').click()
  await settings.click()
  await expect(tonality.locator('option')).toHaveCount(6)
  await expect(tonality).toHaveValue('C')
})

test('Notes : l’historique B/D ne monopolise ni les touches ni le défilement', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: true })
    localStorage.setItem('chordmind.practice.v1', JSON.stringify(['D', 'B'].map(target => ({
      skill: 'notes', target, rating: 'À revoir', mode: 'screen', at: Date.now() - 86400000
    }))))
  })
  await page.clock.install()
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await button('Notes').click()
  await button('Démarrer les 20 notes').click()
  const raw = 'CDEFGAB'.split('')
  const prompt = page.getByRole('heading', { name: /^Retrouve [A-G]$/ })
  const played = []
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByText(`Note ${i} / 20`, { exact: false })).toBeVisible()
    const note = (await prompt.textContent()).at(-1)
    played.push(note)
    if (i === 8) break
    await page.locator(`[data-key="${note === 'C' ? 'D' : 'C'}4"]`).tap()
    await expect(page.getByRole('status')).toContainText('À revoir')
    await page.clock.fastForward(1250)
  }
  expect([...played.slice(0, 7)].sort()).toEqual([...raw].sort())
  expect(played.slice(0, 7)).not.toEqual(raw)
  expect(played[7]).not.toBe(played[6])

  await button('Retour').click()
  await page.getByLabel('Instrument').selectOption('physical')
  await button('Notes').click()
  await button('Défilement chronométré').click()
  await button('Démarrer le défilement').click()
  const scroll = []
  const scrollPrompt = page.getByRole('heading', { name: /^[A-G]$/ })
  for (let i = 1; i <= 7; i++) {
    await expect(page.getByText(`${i} / 20`, { exact: true })).toBeVisible()
    scroll.push(await scrollPrompt.textContent())
    if (i !== 7) await page.clock.fastForward(5050)
  }
  expect([...scroll].sort()).toEqual([...raw].sort())
  expect(scroll).not.toEqual(raw)
})

test('Accords : sélectionner et corriger des notes dans l’octave C5', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true })
  const key = name => page.locator('[data-key="' + name + '"]')
  const range = page.getByRole('combobox', { name: 'Clavier', exact: true })
  await page.goto('/')
  await button('Accords').click()
  await expect(page.getByRole('heading', { name: 'Construis C' })).toBeVisible()
  await expect(range).toHaveValue('standard')
  await expect(key('C3')).toBeVisible()
  await expect(key('C5')).toHaveCount(0)

  await key('G4').tap()
  await page.setViewportSize({ width: 1340, height: 838 })
  await range.selectOption('full')
  await expect(key('C3')).toBeInViewport()
  await expect(key('B5')).toBeInViewport()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(key('G4').locator('rect')).toHaveAttribute('fill', '#ff927d')
  await range.selectOption('upper')
  await expect(key('C3')).toHaveCount(0)
  await expect(key('G4').locator('rect')).toHaveAttribute('fill', '#ff927d')
  for (const n of ['C5', 'F#5']) await key(n).tap()
  await button('Valider les notes').click()
  await expect(key('C5').locator('rect')).toHaveAttribute('fill', '#8cd4ae')
  await expect(key('F#5').locator('rect')).toHaveAttribute('fill', '#ffb680')

  await button('Réessayer').click()
  for (const n of ['C5', 'E5', 'G5']) await key(n).tap()
  await button('Valider les notes').click()
  await expect(page.getByRole('status')).toContainText('Avec hésitation')
  await expect(page.getByRole('heading', { name: 'Construis Am' })).toBeVisible()
  await expect(range).toHaveValue('upper')
})

test('Le bloc gammes guidé change de gamme sans changer la tonalité de la séance', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true })
  const prompt = name => page.getByRole('heading', { name: 'Monte la gamme de ' + name })
  await page.goto('/')
  await page.getByLabel('Instrument').selectOption('physical')
  await button('Commencer ma séance').click()
  await button('Bloc suivant').click()
  await button('Bloc suivant').click()
  await expect(page.getByText('Ma séance · 3/5 · Gammes et tonalités')).toBeVisible()
  await expect(prompt('C')).toBeVisible()
  const scale = page.getByRole('combobox', { name: 'Gamme', exact: true })
  await expect(scale.locator('option')).toHaveCount(24)

  await button('Fluide').click()
  await expect(prompt('G')).toBeVisible()
  await button('Afficher le repère').click()
  await expect(page.getByText('G · A · B · C · D · E · F# · G', { exact: true })).toBeVisible()
  await button('Avec hésitation').click()
  await expect(prompt('F')).toBeVisible()
  await scale.selectOption('F#m')
  await expect(prompt('F♯m')).toBeVisible()
  await button('À revoir').click()
  await expect(prompt('Gm')).toBeVisible()
  const history = await page.evaluate(() => JSON.parse(localStorage.getItem('chordmind.practice.v1')))
  expect(history.filter(entry => entry.skill === 'scales').map(entry => entry.target)).toEqual(['C', 'G', 'F#m'])

  await button('Bloc suivant').click()
  await page.getByText('Réglages · Piano physique', { exact: true }).click()
  await expect(page.getByLabel('Tonalité')).toHaveValue('C')
})

test('Le bloc gammes guidé permet de rejouer une erreur au clavier', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await button('Commencer ma séance').click()
  await button('Bloc suivant').click()
  await button('Bloc suivant').click()
  const tap = note => page.locator('[data-key="' + note + '"]').tap()
  await tap('D3')
  await expect(page.getByRole('status')).toContainText('À revoir')
  await button('Réessayer').click()
  await expect(page.getByRole('heading', { name: 'Monte la gamme de C' })).toBeVisible()
  for (const note of ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4']) await tap(note)
  await expect(page.getByRole('heading', { name: 'Monte la gamme de G' })).toBeVisible()
})
