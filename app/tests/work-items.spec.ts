import { expect, test } from '@playwright/test'

test('shows work items from the backend API', async ({ page }) => {
  const apiResponse = page.waitForResponse((response) =>
    new URL(response.url()).pathname === '/api/work-items' && response.status() === 200,
  )

  await page.goto('/')
  await apiResponse

  const workItems = page.getByRole('region', { name: 'Work items' })
  await expect(workItems.getByRole('listitem')).toHaveText([
    'Review the latest build',
    'Check staging health',
    'Review Playwright results',
  ])
})

test('shows an API error and loads the work items after retry', async ({ page }) => {
  const endpoint = '**/api/work-items'
  await page.route(endpoint, async (route) => {
    // Exercise a real backend HTTP error through the same proxy used by the app.
    const missingUrl = new URL('/api/work-items/unavailable', route.request().url())
    const response = await route.fetch({ url: missingUrl.toString() })
    await route.fulfill({ response })
  })

  const failedResponse = page.waitForResponse((response) =>
    new URL(response.url()).pathname === '/api/work-items' && response.status() === 404,
  )
  await page.goto('/')
  expect(await (await failedResponse).json()).toEqual({ error: 'not_found' })

  const workItems = page.getByRole('region', { name: 'Work items' })
  await expect(workItems.getByRole('alert')).toHaveText('Work items couldn’t be loaded.')
  await page.unroute(endpoint)
  await workItems.getByRole('button', { name: 'Try again' }).click()

  await expect(workItems.getByRole('alert')).toHaveCount(0)
  await expect(workItems.getByRole('listitem')).toHaveCount(3)
})
