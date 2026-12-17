import { describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/vue'

/**
 * See UPSTREAM_ISSUES.md for the mixed Vue compiler builds.
 * Remove the warning filter in vitest.setup.browser.ts when this stops reproducing.
 */
describe('Vitest browser template compilation', () => {
  it('warns about decodeEntities when compiling a string template', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render({ template: '<p>Inline template</p>' })
    const messages = warn.mock.calls.map(([message]) => String(message))
    warn.mockRestore()

    expect(messages).toContain(
      '[@vue/compiler-core] decodeEntities option is passed but will be ignored in non-browser builds.',
    )
  })
})
