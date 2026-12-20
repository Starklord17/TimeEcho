// Playwright CLI run-code evaluates this function against the open local preview.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function checkGalleryHud(page) {
  const results = []
  for (const [level, memories] of [
    ['convergence', 2],
    ['split-signal', 1],
  ]) {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.reload()
    await page.getByRole('switch').check()
    await page.getByRole('combobox').selectOption(level)
    await page.getByRole('button', { name: 'Enter / continue' }).click()
    const hud = page.locator('.cycle-hud')
    for (let i = 1; i <= memories; i++) {
      await hud.getByText('RECORDING RUN').waitFor()
      await page.keyboard.down('w')
      await page.waitForTimeout(500)
      await page.keyboard.up('w')
      await page.keyboard.press('r')
      await hud.getByText('MEMORIES ' + i + ' / ' + memories).waitFor()
    }
    await hud.getByText('RECORDING RUN').waitFor()
    await hud.getByText('NEXT TO FADE').waitFor()
    for (const [width, height] of [
      [768, 432],
      [800, 450],
      [958, 539],
      [960, 540],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height })
      const bounds = await hud.boundingBox()
      const header = await page.locator('header').boundingBox()
      const limit = height < 540 ? 159 + 14 * memories : 211 + 18 * memories
      if (
        !bounds ||
        !header ||
        bounds.y < header.y + header.height ||
        bounds.y + bounds.height > limit
      )
        throw Error(
          level +
            ' ' +
            width +
            'x' +
            height +
            ' HUD exceeds header or ' +
            limit +
            'px: ' +
            JSON.stringify(bounds),
        )
      results.push([level, width, height, bounds.y + bounds.height])
    }
  }
  return results
}
