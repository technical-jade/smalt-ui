import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import { render, screen } from '@testing-library/vue'
import { userEvent } from 'vitest/browser'
import { SSelect } from '../../index'

const nextFrame = () => new Promise(requestAnimationFrame)

/**
 * See UPSTREAM_ISSUES.md for the extra highlight scheduled by Reka.
 * Remove the frame wait in SSelect.spec.browser.ts once this behavior changes.
 */
describe('Reka virtual combobox', () => {
  it('resets an immediate ArrowDown to the first match on the next frame', async () => {
    const options = Array.from({ length: 120 }, (_, index) => ({
      label: `Street ${index}`,
      value: String(index),
    }))
    render(() => h(SSelect, { options, ariaLabel: 'Street', searchable: true }))
    await userEvent.click(screen.getByRole('button', { name: 'Show options' }))
    await screen.findByRole('option', { name: 'Street 0' })
    await nextFrame()

    const input = screen.getByRole<HTMLInputElement>('combobox')
    input.value = 'street 1'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    await nextTick()
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await nextTick()
    const afterArrow = document.querySelector('[data-highlighted]')?.textContent?.trim()
    await nextFrame()
    await nextFrame()
    const afterFrame = document.querySelector('[data-highlighted]')?.textContent?.trim()

    expect(afterArrow).toBe('Street 10')
    expect(afterFrame).toBe('Street 1')
  })
})
