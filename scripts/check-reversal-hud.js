// Run with Playwright CLI against a local preview. See REVERSAL.md.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function checkReversalHud(page) {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.reload()
  await page.getByRole('switch').check()
  await page.getByRole('combobox').selectOption('reversal')
  await page.getByRole('button', { name: 'Enter / continue' }).click()
  await page.getByText('RECORDING RUN').waitFor()
  const walk = async (key, ms) => {
    await page.keyboard.down(key)
    await page.waitForTimeout(ms)
    await page.keyboard.up(key)
  }
  await walk('d', 1140)
  await walk('w', 730)
  await page
    .locator('[data-remote-console] .is-highlighted')
    .waitFor({ timeout: 3000 })
  const results = []
  for (const [width, height] of [
    [768, 432],
    [800, 450],
    [960, 540],
    [1280, 720],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    const footer = await page.locator('footer').boundingBox()
    const header = await page.locator('header').boundingBox()
    const cycle = await page.locator('.cycle-hud').boundingBox()
    const label = await page.locator('.room-label').boundingBox()
    if (
      !footer ||
      !header ||
      !cycle ||
      footer.y < header.y + header.height + 8 ||
      footer.y + footer.height + 8 >
        Math.min(height / 2, cycle.y, label?.y ?? height)
    )
      throw Error('Reversal HUD overlap at ' + width + 'x' + height)
    results.push([width, height, footer.y, footer.y + footer.height])
  }
  await walk('s', 740)
  await page.locator('.objective').waitFor({ timeout: 3000 })
  const restored = await page.locator('footer').boundingBox()
  if (!restored || restored.y < 450) throw Error('Footer did not return')
  return results
}
