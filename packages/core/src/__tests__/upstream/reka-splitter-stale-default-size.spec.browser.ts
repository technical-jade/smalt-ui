import { describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/vue'
import { SSplitter } from '../../index'

/**
 * See UPSTREAM_ISSUES.md for the stale SplitterPanel sizes.
 * Review the dynamic panel docs when the group starts using the updated sizes.
 */
describe('Reka SplitterPanel', () => {
  it('redistributes the original sizes when a panel leaves', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container, rerender } = render(SSplitter, {
      props: {
        panels: [
          { name: 'a', defaultSize: 20 },
          { name: 'b', defaultSize: 30 },
          { name: 'c', defaultSize: 50 },
        ],
      },
      slots: { a: 'A', b: 'B', c: 'C' },
      attrs: { style: 'width: 600px; height: 200px' },
    })
    await rerender({
      panels: [
        { name: 'a', defaultSize: 20 },
        { name: 'c', defaultSize: 80 },
      ],
    })
    const sizes = [...container.querySelectorAll<HTMLElement>('.s-splitter__panel')].map(
      (panel) => panel.style.flexGrow,
    )
    const messages = warn.mock.calls.map(([message]) => String(message))
    warn.mockRestore()

    expect(messages).toContain(
      'WARNING: Invalid layout total size: 20%, 50%. Layout normalization will be applied.',
    )
    expect(sizes).toEqual(['28.6', '71.4'])
  })
})
