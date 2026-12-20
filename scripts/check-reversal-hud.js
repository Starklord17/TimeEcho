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
  const measure = async () => {
    const positions = []
    for (const [width, height] of [
      [768, 432],
      [800, 450],
      [960, 540],
      [1280, 720],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height })
      const controls = await page.locator('footer .controls').boundingBox()
      if (
        !controls ||
        controls.y < height - 60 ||
        controls.y + controls.height > height
      )
        throw Error('Controls left the bottom strip at ' + width + 'x' + height)
      positions.push(controls.y)
    }
    return positions
  }
  const before = await measure()
  await walk('d', 1140)
  await walk('w', 730)
  await page.locator('.reset-control.is-highlighted').waitFor({ timeout: 3000 })
  await page.locator('.objective').waitFor({ state: 'hidden', timeout: 3000 })
  const onPlate = await measure()
  await walk('s', 740)
  await page.locator('.objective').waitFor({ timeout: 3000 })
  const after = await measure()
  if (before.some((y, i) => y !== onPlate[i] || y !== after[i]))
    throw Error('Reversal controls moved during plate interaction')
  return { before, onPlate, after }
}
